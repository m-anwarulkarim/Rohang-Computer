export type UserType = "regular";

export function getUserType(): UserType {
  return "regular";
}

/**
 * Get the display price for a product.
 * Always uses offer_price if available, otherwise regular_price.
 */
export function getUserPrice(product: {
  regular_price: number | null;
  offer_price: number | null;
  paikari_maximum?: number | null;
  nursery_price?: number | null;
}, _userType: UserType = "regular"): { price: number; oldPrice: number | null } {
  const regularPrice = product.regular_price ?? 0;
  const offerPrice = product.offer_price;
  const price = offerPrice ?? regularPrice;
  const oldPrice = offerPrice ? regularPrice : null;
  return { price, oldPrice };
}

/**
 * Get cashback amount - all customers get full cashback.
 */
export function getUserCashback(cashBack: number, _userType: UserType = "regular"): number {
  if (!cashBack || cashBack <= 0) return 0;
  return cashBack;
}

export function getUserTypeLabel(_userType: string | null | undefined): string {
  return "রেগুলার";
}
