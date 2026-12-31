export interface VideoProductSource {
  id: string;
  name: string;
  price: number | string;
  original_price: number | string | null;
  image_url: string | null;
}

export interface VideoContactDetails {
  phone: string;
  whatsapp: string;
  address: string;
}

export function chooseRandomVideoProduct<T extends VideoProductSource>(
  products: readonly T[],
  random: () => number = Math.random,
): T | null {
  const eligible = products.filter((product) => typeof product.image_url === "string" && product.image_url.trim().length > 0);
  if (eligible.length === 0) return null;
  const sample = random();
  const index = Number.isFinite(sample) ? Math.floor(Math.max(0, Math.min(sample, 1 - Number.EPSILON)) * eligible.length) : 0;
  return eligible[index] ?? eligible[0] ?? null;
}

function displayPrice(value: number | string) {
  const price = Number(value);
  return Number.isFinite(price) ? price.toFixed(2).replace(/\.00$/, "") : String(value);
}

export function buildProductVideoCaption(product: VideoProductSource, contact: VideoContactDetails) {
  const lines = [`🛒 ${product.name} من سوبر ماركت خير زمان`, `السعر: ${displayPrice(product.price)} ج.م`];
  const oldPrice = Number(product.original_price);
  const currentPrice = Number(product.price);
  if (Number.isFinite(oldPrice) && oldPrice > currentPrice) {
    lines.push(`السعر قبل الخصم: ${displayPrice(oldPrice)} ج.م`);
  }
  if (contact.phone) lines.push(`📞 للطلب والاستفسار: ${contact.phone}`);
  if (contact.whatsapp) lines.push(`💬 واتساب: ${contact.whatsapp}`);
  if (contact.address) lines.push(`📍 ${contact.address}`);
  lines.push("#خير_زمان #عروض #سوبر_ماركت_خير_زمان");
  return lines.join("\n");
}