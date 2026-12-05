export type ClassValue = string | false | null | undefined;

/** Join the truthy class names. Keeps conditional class logic readable at call sites. */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
