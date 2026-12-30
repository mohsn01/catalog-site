export type SpecEntry = { key: string; value: string };

export function parseSpecs(json: string | null): SpecEntry[] {
  if (!json) return [];
  try {
    const obj = JSON.parse(json) as Record<string, string>;
    return Object.entries(obj).map(([key, value]) => ({ key, value }));
  } catch {
    return [];
  }
}

export function specsFromFormData(formData: FormData): string {
  const keys = formData.getAll("specKey").map(String);
  const values = formData.getAll("specValue").map(String);
  const obj: Record<string, string> = {};
  keys.forEach((key, i) => {
    const trimmedKey = key.trim();
    const trimmedValue = (values[i] ?? "").trim();
    if (trimmedKey && trimmedValue) obj[trimmedKey] = trimmedValue;
  });
  return JSON.stringify(obj);
}

export function normalizeTags(raw: string): string | null {
  const tags = raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const unique = Array.from(new Set(tags));
  return unique.length > 0 ? unique.join(",") : null;
}

export function parseTags(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function parseAttachments(json: string | null): string[] {
  if (!json) return [];
  try {
    const arr = JSON.parse(json);
    return Array.isArray(arr) ? arr.filter((p): p is string => typeof p === "string") : [];
  } catch {
    return [];
  }
}
