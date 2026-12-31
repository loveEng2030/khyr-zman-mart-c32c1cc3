import { describe, expect, it } from "bun:test";
import { buildProductVideoCaption, chooseRandomVideoProduct } from "./marketing-video";

describe("product video helpers", () => {
  it("chooses only products that have an image and returns null when none do", () => {
    const products = [
      { id: "missing", name: "بدون صورة", price: 10, original_price: null, image_url: "" },
      { id: "first", name: "منتج أول", price: 20, original_price: null, image_url: "https://example.com/1.jpg" },
      { id: "second", name: "منتج تاني", price: 30, original_price: null, image_url: "https://example.com/2.jpg" },
    ];

    expect(chooseRandomVideoProduct(products, () => 0)?.id).toBe("first");
    expect(chooseRandomVideoProduct(products, () => 0.99)?.id).toBe("second");
    expect(chooseRandomVideoProduct([products[0]!])).toBeNull();
  });

  it("uses catalog prices and store contact details without adding an unverified offer", () => {
    const caption = buildProductVideoCaption(
      { id: "x", name: "لبن", price: 20, original_price: 25, image_url: "image.jpg" },
      { phone: "0123", whatsapp: "0123", address: "باويط" },
    );

    expect(caption).toContain("السعر: 20 ج.م");
    expect(caption).toContain("السعر قبل الخصم: 25 ج.م");
    expect(caption).toContain("📍 باويط");
    expect(caption).not.toContain("التوصيل");
  });
});