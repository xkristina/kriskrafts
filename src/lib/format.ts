/** Formats a whole Jamaican-dollar amount, e.g. 1000 -> "J$1,000". */
export function formatPrice(amount: number): string {
  return `J$${amount.toLocaleString("en-US")}`;
}

/** Joins words as "a, b and c". */
export function joinList(parts: string[]): string {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts.at(-1) ?? ""}`;
}
