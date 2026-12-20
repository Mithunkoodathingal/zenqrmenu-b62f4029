/** Normalize API cuisine lists without coercing invalid entries into labels. */
export function parseCuisines(raw: unknown): string[] {
  const list: unknown[] = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  const out: string[] = [];
  for (const entry of list) {
    const value = typeof entry === "object" && entry !== null && "name" in entry ? entry.name : entry;
    if (typeof value !== "string") continue;
    const name = value.trim();
    if (name && !out.some((existing) => existing.toLowerCase() === name.toLowerCase())) out.push(name);
  }
  return out;
}