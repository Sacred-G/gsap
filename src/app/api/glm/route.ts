import { NextResponse } from "next/server";

// Allow long-running generations (GLM "thinking" can take several minutes).
// NOTE: Vercel caps maxDuration at 300s on the Hobby plan (60s default). Raise
// this only if the project is on Pro/Enterprise, which allow up to 800s.
export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GLM_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GLM_API_KEY environment variable is not configured on the server." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { model = "glm-5.2", messages, temperature = 0.5, response_format, stream = false } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request payload. 'messages' array is required." },
        { status: 400 }
      );
    }

    // We request a STREAM from Z.AI even though we return a single JSON blob to
    // the client. Streaming makes Z.AI flush response headers immediately, which
    // avoids undici's ~5-minute Headers Timeout that fires when a slow
    // "thinking" generation produces no headers until it fully completes.
    
    // Build request payload — disable thinking when structured JSON output is
    // requested because some Z.AI models reject the combination or produce
    // malformed responses.
    const requestPayload: Record<string, unknown> = {
      model,
      messages,
      temperature,
      stream: true,
    };
    if (response_format) {
      requestPayload.response_format = response_format;
    } else {
      requestPayload.thinking = { type: "enabled" };
    }

    // Call Z.AI API
    const response = await fetch("https://api.z.ai/api/paas/v4/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestPayload),
    });

    if (!response.ok || !response.body) {
      const errorText = await response.text().catch(() => "");
      let errorDetails: string;
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = errorJson.error?.message || errorJson.message || response.statusText;
      } catch {
        errorDetails = errorText || response.statusText;
      }
      console.error(`Z.AI GLM API error [${response.status}]:`, errorDetails);
      return NextResponse.json(
        { 
          error: "Error response from Z.AI GLM service.", 
          status: response.status,
          details: errorDetails 
        },
        { status: response.status }
      );
    }

    if (stream) {
      return new Response(response.body, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        },
      });
    }

    // Accumulate the SSE stream into the final assistant message so the client
    // contract (data.choices[0].message.content) stays unchanged.
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let content = "";
    let reasoning = "";
    let finishReason: string | null = null;
    let responseModel = model;

    const consumeLine = (line: string) => {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) return;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === "[DONE]") return;
      try {
        const json = JSON.parse(payload);
        if (json.model) responseModel = json.model;
        const choice = json.choices?.[0];
        if (!choice) return;
        const delta = choice.delta ?? choice.message ?? {};
        if (typeof delta.content === "string") content += delta.content;
        if (typeof delta.reasoning_content === "string") reasoning += delta.reasoning_content;
        if (choice.finish_reason) finishReason = choice.finish_reason;
      } catch {
        // Ignore keep-alive comments and partial fragments.
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx;
      while ((idx = buffer.indexOf("\n")) !== -1) {
        consumeLine(buffer.slice(0, idx));
        buffer = buffer.slice(idx + 1);
      }
    }
    if (buffer.trim()) consumeLine(buffer);

    return NextResponse.json({
      model: responseModel,
      choices: [
        {
          index: 0,
          finish_reason: finishReason ?? "stop",
          message: {
            role: "assistant",
            content,
            reasoning_content: reasoning,
          },
        },
      ],
    });
  } catch (error: any) {
    console.error("Z.AI GLM proxy route exception:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while processing GLM request.", details: error.message },
      { status: 500 }
    );
  }
}
