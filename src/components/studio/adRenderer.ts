// Canvas renderer for Khair Zaman ads. The same function draws the live preview and the PNG export.
export type AdTemplate = "single" | "group" | "weekly" | "discount" | "general";
export interface AdItem { id: string; name: string; price: string; oldPrice: string; size: string; imageUrl: string | null }
export interface AdContact { phone: string; whatsapp: string; facebook: string; address: string }
export interface AdOptions {
  template: AdTemplate; width: number; height: number;
  brand: string; headline: string; tagline: string; items: AdItem[]; contact: AdContact;
}

const C = { green: "#0f5132", greenDark: "#0a3a24", lime: "#e4f222", gold: "#f6b900", red: "#d7141c", card: "#fffdf2", ink: "#1c1c1c" };
const FONT = "Cairo, Tahoma, sans-serif";

const cache = new Map<string, Promise<HTMLImageElement | null>>();
export function loadImage(url: string) {
  if (!cache.has(url)) {
    cache.set(url, new Promise((res) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = url;
    }));
  }
  return cache.get(url)!;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function fitText(ctx: CanvasRenderingContext2D, text: string, max: number, size: number, weight = 800) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${FONT}`; s -= 2; } while (ctx.measureText(text).width > max && s > 12);
}
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, lines = 2) {
  const words = text.split(" "); const out: string[] = []; let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t;
  }
  if (cur) out.push(cur);
  return out.slice(0, lines);
}

export async function renderAd(canvas: HTMLCanvasElement, o: AdOptions) {
  canvas.width = o.width; canvas.height = o.height;
  const ctx = canvas.getContext("2d")!;
  try { await document.fonts.load(`900 40px Cairo`); } catch { /* fallback font */ }
  const W = o.width, H = o.height;
  ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";

  // background
  ctx.fillStyle = C.lime; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc((i * 173) % W, (i * 311) % H, 40 + (i % 4) * 25, 0, Math.PI * 2); ctx.fill(); }

  // header
  const headH = 190;
  ctx.fillStyle = C.green; rr(ctx, 0, 0, W, headH, 0); ctx.fill();
  ctx.fillStyle = C.gold; ctx.fillRect(0, headH - 10, W, 10);
  ctx.fillStyle = C.lime; fitText(ctx, o.brand, W - 120, 120, 900);
  ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowOffsetY = 5;
  ctx.fillText(o.brand, W / 2, headH / 2 - 5); ctx.shadowColor = "transparent";

  // red ribbon
  const ribY = headH + 22, ribH = 92;
  ctx.fillStyle = C.red; ctx.beginPath();
  ctx.moveTo(80, ribY); ctx.lineTo(W - 80, ribY); ctx.lineTo(W - 50, ribY + ribH / 2); ctx.lineTo(W - 80, ribY + ribH);
  ctx.lineTo(80, ribY + ribH); ctx.lineTo(50, ribY + ribH / 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; fitText(ctx, o.headline, W - 220, 60, 900);
  ctx.fillText(o.headline, W / 2, ribY + ribH / 2 + 2);

  let y = ribY + ribH + 18;
  if (o.tagline) {
    ctx.fillStyle = C.greenDark; fitText(ctx, o.tagline, W - 120, 38, 800);
    ctx.fillText(o.tagline, W / 2, y + 22); y += 58;
  }

  const footH = 150, gap = 22, pad = 40;
  const areaH = H - footH - y - 20;
  const items = o.items;
  if (items.length === 0) {
    ctx.fillStyle = C.green; fitText(ctx, "منتجات طازجة • أسعار مناسبة • توصيل للبيت", W - 120, 50, 900);
    ctx.fillText("منتجات طازجة • أسعار مناسبة • توصيل للبيت", W / 2, y + areaH / 2);
  } else {
    const n = items.length;
    const cols = n === 1 ? 1 : n <= 4 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const cw = (W - pad * 2 - gap * (cols - 1)) / cols;
    const ch = (areaH - gap * (rows - 1)) / rows;
    const imgs = await Promise.all(items.map((it) => (it.imageUrl ? loadImage(it.imageUrl) : Promise.resolve(null))));
    items.forEach((it, i) => {
      const r = Math.floor(i / cols), cIdx = i % cols;
      const x = W - pad - cw - cIdx * (cw + gap); // RTL order
      const cy = y + r * (ch + gap);
      drawCard(ctx, it, imgs[i], x, cy, cw, n === 1 ? Math.min(ch, areaH) : ch, n === 1);
    });
  }

  // footer
  const fy = H - footH;
  ctx.fillStyle = C.greenDark; ctx.fillRect(0, fy, W, footH);
  ctx.fillStyle = C.gold; ctx.fillRect(0, fy, W, 8);
  ctx.fillStyle = C.lime; ctx.font = `800 32px ${FONT}`;
  const c = o.contact;
  ctx.fillText(`📞 ${c.phone}   •   واتساب ${c.whatsapp}`, W / 2, fy + 50);
  ctx.fillStyle = "#ffffff"; fitText(ctx, `${c.address ? "📍 " + c.address + "   " : ""}${c.facebook ? "فيسبوك: " + c.facebook : ""}`, W - 80, 26, 700);
  ctx.fillText(`${c.address ? "📍 " + c.address + "   " : ""}${c.facebook ? "فيسبوك: " + c.facebook : ""}`, W / 2, fy + 105);
}

function drawCard(ctx: CanvasRenderingContext2D, it: AdItem, img: HTMLImageElement | null, x: number, y: number, w: number, h: number, big: boolean) {
  ctx.fillStyle = C.card; rr(ctx, x, y, w, h, 26); ctx.fill();
  ctx.lineWidth = big ? 10 : 6; ctx.strokeStyle = C.gold; ctx.stroke();
  const priceH = big ? 130 : Math.max(60, h * 0.2);
  const nameH = big ? 110 : Math.max(44, h * 0.17);
  const imgH = h - priceH - nameH - 20;
  if (img) {
    const s = Math.min((w - 30) / img.width, imgH / img.height);
    const iw = img.width * s, ih = img.height * s;
    ctx.drawImage(img, x + (w - iw) / 2, y + 12 + (imgH - ih) / 2, iw, ih);
  }
  // name + size
  ctx.fillStyle = C.ink; fitText(ctx, it.name, w - 24, big ? 54 : Math.min(34, w / 9), 900);
  const ny = y + 12 + imgH + nameH * 0.38;
  ctx.fillText(it.name, x + w / 2, ny);
  if (it.size) { ctx.fillStyle = C.green; fitText(ctx, it.size, w - 24, big ? 34 : Math.min(24, w / 12), 700); ctx.fillText(it.size, x + w / 2, ny + nameH * 0.42); }
  // prices
  const py = y + h - priceH - 8;
  const hasOld = !!it.oldPrice && Number(it.oldPrice) > Number(it.price);
  const newW = hasOld ? (w - 30) * 0.58 : w - 24;
  const nx = x + w - 12 - newW;
  ctx.fillStyle = C.gold; rr(ctx, nx, py, newW, priceH, 18); ctx.fill();
  ctx.fillStyle = C.red; fitText(ctx, `${it.price} ج`, newW - 16, big ? 90 : priceH * 0.62, 900);
  ctx.fillText(`${it.price} ج`, nx + newW / 2, py + priceH / 2 + 3);
  if (hasOld) {
    const ow = w - 30 - newW, ox = x + 12;
    ctx.fillStyle = C.green; rr(ctx, ox, py, ow, priceH, 18); ctx.fill();
    ctx.fillStyle = "#ffffff"; fitText(ctx, `${it.oldPrice}`, ow - 14, big ? 56 : priceH * 0.42, 800);
    const t = `${it.oldPrice}`; ctx.fillText(t, ox + ow / 2, py + priceH / 2);
    const tw = ctx.measureText(t).width;
    ctx.strokeStyle = C.red; ctx.lineWidth = big ? 6 : 4; ctx.beginPath();
    ctx.moveTo(ox + ow / 2 - tw / 2 - 4, py + priceH / 2 + 4); ctx.lineTo(ox + ow / 2 + tw / 2 + 4, py + priceH / 2 - 4); ctx.stroke();
  }
}

export function buildCaption(o: AdOptions) {
  const lines: string[] = [];
  const intro: Record<AdTemplate, string> = {
    single: "✨ منتج مميز من خير زمان ✨",
    group: "🛒 تشكيلة حلوة مستنياك في خير زمان",
    weekly: "📅 عروض الأسبوع من خير زمان وصلت!",
    discount: "🔥 عروض وخصومات خير زمان 🔥",
    general: "💚 سوبر ماركت خير زمان.. كل اللي بيتك محتاجه في مكان واحد",
  };
  lines.push(intro[o.template]);
  if (o.headline) lines.push(o.headline);
  if (o.tagline) lines.push(o.tagline);
  lines.push("");
  for (const it of o.items) {
    const old = it.oldPrice && Number(it.oldPrice) > Number(it.price) ? ` بدل ${it.oldPrice} ج` : "";
    lines.push(`✅ ${it.name}${it.size ? ` (${it.size})` : ""}: ${it.price} ج${old}`);
  }
  if (o.items.length) lines.push("");
  lines.push("🛵 اطلب دلوقتي واحنا نوصلك لحد البيت");
  if (o.contact.phone) lines.push(`📞 للطلب والاستفسار: ${o.contact.phone}`);
  if (o.contact.whatsapp) lines.push(`💬 واتساب: ${o.contact.whatsapp}`);
  if (o.contact.address) lines.push(`📍 ${o.contact.address}`);
  lines.push("");
  lines.push("#خير_زمان #سوبر_ماركت_خير_زمان #عروض #تسوق #مصر");
  return lines.join("\n");
}
