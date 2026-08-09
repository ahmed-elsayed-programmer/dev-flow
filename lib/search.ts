export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function exactCaseInsensitiveRegex(value: string): RegExp {
  return new RegExp(`^${escapeRegex(value)}$`, "i");
}

export function normalizeTagName(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizedTagNames(values: string[]): Set<string> {
  return new Set(values.map(normalizeTagName));
}
