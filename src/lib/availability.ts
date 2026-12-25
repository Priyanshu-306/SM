export type Availability = "IN_STOCK" | "LIMITED" | "OUT";

export function availabilityOf(qty: number, limitedAt: number): Availability {
  if (qty <= 0) return "OUT";
  if (qty <= limitedAt) return "LIMITED";
  return "IN_STOCK";
}
