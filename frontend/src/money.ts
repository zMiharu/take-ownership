/** Format an integer amount of VND, like 190.000 ₫. */
export function formatMoney(vnd: number): string {
  return new Intl.NumberFormat('vi-VN').format(vnd) + ' ₫';
}

export const FREE_SHIPPING_FROM = 500_000;
export const FLAT_SHIPPING_FEE = 30_000;

/** Mirror of the backend rule, for display only. */
export function displayShippingFee(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_FROM ? 0 : FLAT_SHIPPING_FEE;
}
