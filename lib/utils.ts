type ClassValue = string | number | null | false | undefined | ClassValue[] | Record<string, boolean>;

function toClassNames(input: ClassValue): string[] {
  if (!input) return [];
  if (typeof input === "string" || typeof input === "number") return [String(input)];
  if (Array.isArray(input)) return input.flatMap(toClassNames);
  return Object.entries(input)
    .filter(([, active]) => active)
    .map(([key]) => key);
}

export function cn(...inputs: ClassValue[]) {
  return inputs.flatMap(toClassNames).join(" ");
}
