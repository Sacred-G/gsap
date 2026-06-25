export interface MessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: string;
  reasoning?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  saved?: boolean;
}

export interface ArtifactItem {
  title: string;
  language: string;
  code: string;
}

export interface ArtifactVersion {
  id: string;
  timestamp: string;
  title: string;
  language: string;
  code: string;
  files?: SkillFile[];
  label?: string;
  note?: string;
}

export interface SkillFile {
  path: string;
  language: string;
  content: string;
}

export type ChatMode = "prompt" | "skill" | "artifact";

export const MODEL_OPTIONS = [
  { id: "glm-5.2", label: "GLM-5.2", description: "Reasoning + code", vision: false },
  { id: "glm-5v-turbo", label: "GLM-5V Turbo", description: "Vision + fast", vision: true },
  { id: "glm-4.6", label: "GLM-4.6", description: "Balanced", vision: false },
] as const;

export type ModelId = (typeof MODEL_OPTIONS)[number]["id"];

export const DEFAULT_MODEL = "glm-5.2" as const;
