// Lightweight token estimate (~4 chars/token for English, ~2 for CJK).
// Used only for a UI readout — never billing or limits.
export function estimateTokens(text: string): number {
  if (!text) return 0;
  const cjk = (text.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || []).length;
  const rest = text.length - cjk;
  return Math.ceil(rest / 4 + cjk / 1.5);
}
