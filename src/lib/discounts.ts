export interface DiscountPricedProduct {
  price: number;
  original_price?: number | null;
}

export function getDiscountAmount(product: DiscountPricedProduct): number {
  if (product.original_price == null) return 0;
  return Math.max(0, product.original_price - product.price);
}

export function rankDiscountedProducts<T extends DiscountPricedProduct>(products: T[]): T[] {
  return products
    .filter((product) => getDiscountAmount(product) > 0)
    .toSorted((a, b) => getDiscountAmount(b) - getDiscountAmount(a));
}