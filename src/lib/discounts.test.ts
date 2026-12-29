import { describe, expect, it } from "bun:test";
import { getDiscountAmount, rankDiscountedProducts } from "./discounts";

describe("discount ranking", () => {
  it("orders valid discounts by pounds saved, not percentage", () => {
    const products = [
      { id: "higher-percent", price: 70, original_price: 100 },
      { id: "higher-saving", price: 465, original_price: 500 },
      { id: "no-old-price", price: 40 },
      { id: "same-price", price: 25, original_price: 25 },
      { id: "old-price-below-current", price: 30, original_price: 20 },
    ];

    expect(rankDiscountedProducts(products).map((product) => product.id)).toEqual([
      "higher-saving",
      "higher-percent",
    ]);
    expect(getDiscountAmount(products[0]!)).toBe(30);
  });
});