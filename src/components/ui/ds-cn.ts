/** Join class names for design-system components (no external deps). */
export function dsCn(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}