import { NextResponse } from "next/server";
import { createHash } from "crypto";

// Deploy a static single-file site to Vercel using the user's API token.
// The token is supplied per-request by the client (stored in the user's
// browser localStorage) — we never persist it server-side.

export const maxDuration = 60;

interface DeployBody {
  token: string;
  projectName: string;
  files: { path: string; content: string }[];
}

async function uploadFile(token: string, content: string, sha: string, size: number) {
  const res = await fetch("https://api.vercel.com/v2/files", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/octet-stream",
      "x-vercel-digest": sha,
      "Content-Length": String(size),
    },
    body: content,
  });
  if (!res.ok && res.status !== 409) {
    const text = await res.text().catch(() => "");
    throw new Error(`File upload failed (${res.status}): ${text}`);
  }
  return sha;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as DeployBody;
    if (!body.token || !body.files || body.files.length === 0) {
      return NextResponse.json(
        { error: "Missing token or files." },
        { status: 400 }
      );
    }
    const projectName = (body.projectName || "gsap-lab-artifact")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 52) || "gsap-lab-artifact";

    // Step 1: upload each file content by SHA
    const fileManifest: { file: string; sha: string; size: number }[] = [];
    for (const f of body.files) {
      const buf = Buffer.from(f.content, "utf-8");
      const sha = createHash("sha1").update(buf).digest("hex");
      const size = buf.length;
      await uploadFile(body.token, f.content, sha, size);
      fileManifest.push({ file: f.path, sha, size });
    }

    // Step 2: create the deployment
    const depRes = await fetch("https://api.vercel.com/v13/deployments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${body.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: projectName,
        target: "production",
        files: fileManifest,
        projectSettings: {
          framework: null,
          buildCommand: null,
          outputDirectory: ".",
          installCommand: null,
          devCommand: null,
        },
      }),
    });

    if (!depRes.ok) {
      const text = await depRes.text().catch(() => "");
      let msg = text;
      try {
        msg = JSON.parse(text).error?.message || text;
      } catch {}
      return NextResponse.json(
        { error: "Vercel deployment failed.", details: msg },
        { status: depRes.status }
      );
    }

    const dep = await depRes.json();
    const url = dep.url ? `https://${dep.url}` : null;
    const inspectorUrl = dep.inspectorUrl || null;
    return NextResponse.json({
      url,
      inspectorUrl,
      deploymentId: dep.id,
      projectName,
    });
  } catch (error: any) {
    console.error("Vercel deploy route error:", error);
    return NextResponse.json(
      { error: "Deploy failed.", details: error.message },
      { status: 500 }
    );
  }
}
