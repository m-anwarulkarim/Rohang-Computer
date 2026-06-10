export const FULL_DELIVERY_CHARGE = 0;

export function getDeliveryCharge(_totalPrice?: number, _userType?: string): number {
  return 0;
}

export function getMinOrderAmount(_userType?: string): number {
  return 0;
}

export function getDeliveryLabel(_charge: number): string {
  return "ফ্রি";
}
