export type TrimCommand = {
  startSeconds: number;
  endSeconds: number;
};

function toSeconds(raw: string) {
  if (raw.includes(":")) {
    const parts = raw.split(":").map((part) => Number(part));
    if (parts.some((part) => Number.isNaN(part))) return null;
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return null;
  }
  const value = Number(raw);
  if (Number.isNaN(value)) return null;
  return value;
}

export function parseTrimPrompt(prompt: string): TrimCommand | null {
  const normalized = prompt.toLowerCase();
  const match =
    normalized.match(/(\\d{1,2}:\\d{2}(?::\\d{2})?)\\s*-\\s*(\\d{1,2}:\\d{2}(?::\\d{2})?)/) ||
    normalized.match(/(\\d+(?:\\.\\d+)?)\\s*(?:s|sec|secs|seconds)?\\s*-\\s*(\\d+(?:\\.\\d+)?)\\s*(?:s|sec|secs|seconds)?/);

  if (!match) return null;
  const start = toSeconds(match[1]);
  const end = toSeconds(match[2]);

  if (start === null || end === null || end <= start) return null;

  return { startSeconds: start, endSeconds: end };
}
