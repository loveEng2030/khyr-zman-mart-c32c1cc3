import QRCode from "qrcode";
import storeLogo from "@/assets/logo.webp";

// Canvas renderer for Khair Zaman ads. The same function draws the live preview and PNG export.
export type AdTemplate = "single" | "group" | "weekly" | "discount" | "general" | "showcase" | "vertical" | "gallery";
export interface AdItem { id: string; name: string; price: string; oldPrice: string; size: string; imageUrl: string | null; imageFit?: "contain" | "cover" }
export interface AdContact { phone: string; whatsapp: string; facebook: string; address: string; cash: string; siteUrl: string }
export interface AdOptions {
  template: AdTemplate; width: number; height: number;
  brand: string; headline: string; tagline: string; items: AdItem[]; contact: AdContact;
}

const C = { green: "#064c27", greenDark: "#043d20", lime: "#f8facd", gold: "#ffd21f", yellowBorder: "#d8b800", red: "#c91424", card: "#fffdf0", ink: "#124b29", muted: "#e9e9b8" };
const FONT = "Cairo, Tahoma, sans-serif";

const cache = new Map<string, Promise<HTMLImageElement | null>>();
export function loadImage(url: string) {
  let pending = cache.get(url);
  if (!pending) {
    pending = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
    cache.set(url, pending);
  }
  return pending;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function fitText(ctx: CanvasRenderingContext2D, text: string, max: number, size: number, weight = 800) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${FONT}`; s -= 2; } while (ctx.measureText(text).width > max && s > 12);
}
function drawWhatsAppIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.strokeStyle = "#fffdf0";
  ctx.lineWidth = Math.max(3, size * 0.075);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.arc(x, y, size * 0.4, 0.3, Math.PI * 2.15);
  ctx.lineTo(x - size * 0.28, y + size * 0.36);
  ctx.lineTo(x - size * 0.19, y + size * 0.16);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - size * 0.13, y - size * 0.17);
  ctx.quadraticCurveTo(x - size * 0.24, y - size * 0.2, x - size * 0.24, y - size * 0.06);
  ctx.quadraticCurveTo(x - size * 0.12, y + size * 0.19, x + size * 0.13, y + size * 0.23);
  ctx.quadraticCurveTo(x + size * 0.27, y + size * 0.16, x + size * 0.19, y + size * 0.04);
  ctx.stroke();
  ctx.restore();
}

export async function renderAd(canvas: HTMLCanvasElement, o: AdOptions) {
  canvas.width = o.width; canvas.height = o.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");
  try { await document.fonts.load("900 40px Cairo"); } catch { /* fallback font */ }
  const W = o.width, H = o.height;
  ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle";

  // Pale lemon background, matching the supplied store flyer.
  ctx.fillStyle = C.lime; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, Math.max(14, H * 0.012));

  const side = W * 0.065;
  const top = H * 0.018;
  const brandH = H * 0.105;
  const ribbonY = top + brandH;
  const ribbonH = H * 0.074;
  const taglineH = o.tagline ? H * 0.058 : H * 0.025;
  const gap = H * 0.014;
  const footerH = H * 0.22;

  // Large green store name; leave the logo-like headline clean and prominent.
  ctx.fillStyle = C.green;
  fitText(ctx, o.brand, W - side * 2, H * 0.083, 900);
  ctx.fillText(o.brand, W / 2, top + brandH * 0.48);
  const logo = await loadImage(storeLogo);
  if (logo) {
    const diameter = H * 0.095;
    const logoX = W * 0.12 - diameter / 2;
    const logoY = top + brandH * 0.48 - diameter / 2;
    ctx.save();
    ctx.fillStyle = C.card; ctx.beginPath(); ctx.arc(logoX + diameter / 2, logoY + diameter / 2, diameter / 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(logoX + diameter / 2, logoY + diameter / 2, diameter / 2, 0, Math.PI * 2); ctx.clip();
    const cropSize = Math.min(logo.width, logo.height);
    const cropY = Math.max(0, Math.min(logo.height - cropSize, (logo.height - cropSize) * 0.28));
    ctx.drawImage(logo, 0, cropY, cropSize, cropSize, logoX, logoY, diameter, diameter);
    ctx.restore();
    ctx.strokeStyle = C.gold; ctx.lineWidth = Math.max(4, H * 0.004);
    ctx.beginPath(); ctx.arc(logoX + diameter / 2, logoY + diameter / 2, diameter / 2, 0, Math.PI * 2); ctx.stroke();
  }
  const cartX = W * 0.84, cartY = top + brandH * 0.28, cartScale = H * 0.0005;
  ctx.save();
  ctx.translate(cartX, cartY);
  ctx.scale(cartScale, cartScale);
  ctx.strokeStyle = C.green; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 0); ctx.lineTo(27, 42); ctx.lineTo(76, 42); ctx.lineTo(90, 12); ctx.lineTo(20, 12); ctx.stroke();
  ctx.beginPath(); ctx.arc(39, 55, 5, 0, Math.PI * 2); ctx.arc(70, 55, 5, 0, Math.PI * 2); ctx.fillStyle = C.green; ctx.fill();
  ctx.restore();

  // Red rounded title strip.
  ctx.fillStyle = C.red; rr(ctx, side * 0.8, ribbonY, W - side * 1.6, ribbonH, ribbonH * 0.36); ctx.fill();
  ctx.fillStyle = C.gold;
  fitText(ctx, o.headline, W - side * 2.4, ribbonH * 0.61, 900);
  ctx.fillText(o.headline, W / 2, ribbonY + ribbonH / 2);

  let contentY = ribbonY + ribbonH + gap * 0.65;
  if (o.tagline) {
    const labelW = W * 0.66;
    ctx.fillStyle = C.green; rr(ctx, (W - labelW) / 2, contentY, labelW, taglineH * 0.72, taglineH * 0.22); ctx.fill();
    ctx.fillStyle = "#fffdf0"; fitText(ctx, o.tagline, labelW - 28, taglineH * 0.48, 800);
    ctx.fillText(o.tagline, W / 2, contentY + taglineH * 0.36);
    contentY += taglineH * 0.72 + gap;
  }

  const items = o.items;
  const gridBottom = H - footerH - gap * 0.7;
  const gridH = gridBottom - contentY;
  if (!items.length) {
    ctx.fillStyle = C.green; fitText(ctx, "كل احتياجات بيتك بأفضل الأسعار", W - side * 2, 52, 900);
    ctx.fillText("كل احتياجات بيتك بأفضل الأسعار", W / 2, contentY + gridH / 2);
  } else {
    const cols = o.template === "showcase" ? (items.length < 3 ? items.length : 3) : o.template === "vertical" || o.template === "gallery" ? Math.min(items.length, 2) : items.length === 1 ? 1 : 2;
    const rows = Math.ceil(items.length / cols);
    const cardGap = Math.max(12, W * 0.018);
    const cw = (W - side * 2 - cardGap * (cols - 1)) / cols;
    const ch = (gridH - cardGap * (rows - 1)) / rows;
    const imgs = await Promise.all(items.map((it) => it.imageUrl ? loadImage(it.imageUrl) : Promise.resolve(null)));
    items.forEach((it, index) => {
      const row = Math.floor(index / cols), col = index % cols;
      const x = W - side - cw - col * (cw + cardGap);
      if (o.template === "vertical") {
        drawVerticalCard(ctx, it, imgs[index], x, contentY + row * (ch + cardGap), cw, ch);
      } else if (o.template === "gallery") {
        drawGalleryCard(ctx, it, imgs[index], x, contentY + row * (ch + cardGap), cw, ch);
      } else {
        drawCard(ctx, it, imgs[index], x, contentY + row * (ch + cardGap), cw, ch, items.length === 1);
      }
    });
  }

  // Solid dark-green contact footer.
  const fy = H - footerH;
  ctx.fillStyle = C.greenDark; ctx.fillRect(0, fy, W, footerH);
  ctx.fillStyle = C.gold; ctx.fillRect(0, fy, W, Math.max(8, H * 0.007));
  const c = o.contact;
  ctx.fillStyle = "#fffdf0";
  const leftX = W * 0.28;
  const rightX = W * 0.72;
  const splitX = W / 2;
  ctx.fillStyle = C.gold; ctx.fillRect(splitX - 2, fy + footerH * 0.1, 4, footerH * 0.29);
  ctx.fillStyle = "#fffdf0";
  const whatsappNumber = c.whatsapp || c.phone;
  fitText(ctx, whatsappNumber, W * 0.235, Math.max(24, H * 0.027), 900);
  ctx.fillText(whatsappNumber, leftX + W * 0.025, fy + footerH * 0.16);
  drawWhatsAppIcon(ctx, leftX - W * 0.12, fy + footerH * 0.16, H * 0.047);
  fitText(ctx, c.cash, W * 0.25, Math.max(22, H * 0.027), 800);
  ctx.fillText(c.cash, rightX, fy + footerH * 0.16);
  ctx.fillStyle = C.gold;
  ctx.font = `700 ${Math.max(14, H * 0.017)}px ${FONT}`;
  ctx.fillText("هاتف / واتساب", leftX, fy + footerH * 0.27);
  ctx.fillText("كاش", rightX, fy + footerH * 0.27);
  ctx.fillStyle = C.gold;
  fitText(ctx, c.address ? `📍 العنوان: ${c.address}` : "", W - side * 1.4, H * 0.02, 800);
  if (c.address) ctx.fillText(`📍 العنوان: ${c.address}`, W / 2, fy + footerH * 0.36);

  const qrSize = Math.min(W * 0.13, footerH * 0.36);
  const qrY = fy + footerH * 0.39;
  const qrLeftX = W * 0.22 - qrSize / 2;
  const qrRightX = W * 0.78 - qrSize / 2;
  const qrTargets = [c.siteUrl, c.facebook ? (c.facebook.startsWith("http") ? c.facebook : `https://${c.facebook}`) : ""];
  const qrXs = [qrLeftX, qrRightX];
  const qrLabels = ["موقع المتجر", "فيسبوك"];
  for (let i = 0; i < qrTargets.length; i++) {
    const target = qrTargets[i];
    if (!target) continue;
    try {
      const qrData = await QRCode.toDataURL(target, { width: 320, margin: 1, errorCorrectionLevel: "M" });
      const qrImg = await loadImage(qrData);
      if (!qrImg) continue;
      const cardX = qrXs[i] - qrSize * 0.13;
      const cardY = qrY - qrSize * 0.12;
      const cardW = qrSize * 1.26;
      const cardH = qrSize * 1.5;
      ctx.fillStyle = "#fffdf0"; rr(ctx, cardX, cardY, cardW, cardH, Math.max(8, qrSize * 0.08)); ctx.fill();
      ctx.drawImage(qrImg, qrXs[i], qrY, qrSize, qrSize);
      ctx.fillStyle = C.green; ctx.font = `800 ${Math.max(12, H * 0.012)}px ${FONT}`;
      ctx.fillText(qrLabels[i], qrXs[i] + qrSize / 2, qrY + qrSize * 1.08);
    } catch { /* Flyer remains usable if an optional QR target is missing. */ }
  }
  const mottoH = footerH * 0.075;
  ctx.fillStyle = C.gold; rr(ctx, W * 0.035, H - footerH * 0.095, W * 0.93, mottoH, mottoH * 0.36); ctx.fill();
  ctx.fillStyle = C.green; ctx.font = `900 ${Math.max(14, H * 0.019)}px ${FONT}`;
  ctx.fillText("خير زمان .. دايماً معاكم", W / 2, H - footerH * 0.0575);
}

function drawCard(ctx: CanvasRenderingContext2D, it: AdItem, img: HTMLImageElement | null, x: number, y: number, w: number, h: number, big: boolean) {
  const border = Math.max(5, w * 0.012);
  ctx.fillStyle = C.card; rr(ctx, x, y, w, h, Math.min(28, w * 0.055)); ctx.fill();
  ctx.lineWidth = border; ctx.strokeStyle = C.yellowBorder; ctx.stroke();
  // Inner keyline recreates the flyer’s double yellow frame.
  ctx.lineWidth = Math.max(2, border * 0.42); ctx.strokeStyle = "#f5de55";
  rr(ctx, x + border * 1.45, y + border * 1.45, w - border * 2.9, h - border * 2.9, Math.min(22, w * 0.04)); ctx.stroke();

  const pad = Math.max(12, w * 0.045);
  const imageW = w * (big ? 0.36 : 0.38);
  const imageX = x + pad;
  const imageY = y + pad;
  const imageH = h - pad * 2;
  ctx.fillStyle = C.muted; rr(ctx, imageX, imageY, imageW, imageH, Math.min(18, w * 0.035)); ctx.fill();
  ctx.lineWidth = Math.max(3, w * 0.008); ctx.strokeStyle = "#b6ad59"; ctx.stroke();
  if (img) {
    const mode = it.imageFit ?? "contain";
    const ratio = mode === "cover"
      ? Math.max((imageW - pad) / img.width, (imageH - pad) / img.height)
      : Math.min((imageW - pad) / img.width, (imageH - pad) / img.height);
    const s = ratio;
    const iw = img.width * s, ih = img.height * s;
    ctx.save();
    rr(ctx, imageX, imageY, imageW, imageH, Math.min(18, w * 0.035));
    ctx.clip();
    ctx.drawImage(img, imageX + (imageW - iw) / 2, imageY + (imageH - ih) / 2, iw, ih);
    ctx.restore();
  } else {
    ctx.fillStyle = C.green; ctx.font = `700 ${Math.max(16, Math.min(30, w * 0.05))}px ${FONT}`;
    ctx.fillText("صورة المنتج", imageX + imageW / 2, imageY + imageH / 2);
  }

  const tx = imageX + imageW + pad * 0.55;
  const tw = w - imageW - pad * 2.4;
  const hasOld = !!it.oldPrice && Number(it.oldPrice) > Number(it.price);
  const nameH = h * 0.27;
  ctx.fillStyle = C.green; fitText(ctx, it.name, tw, Math.min(big ? 46 : 34, h * 0.15), 900);
  const nameY = y + h * (hasOld ? 0.2 : 0.3);
  ctx.fillText(it.name, tx + tw / 2, nameY);
  if (it.size) {
    ctx.fillStyle = C.green; fitText(ctx, it.size, tw, Math.min(28, h * 0.09), 800);
    ctx.fillText(it.size, tx + tw / 2, nameY + nameH * 0.62);
  }

  const priceY = y + h * (hasOld ? 0.4 : 0.58);
  const priceH = h * (hasOld ? 0.48 : 0.32);
  if (hasOld) {
    const oldH = priceH * 0.46;
    ctx.fillStyle = C.green; rr(ctx, tx, priceY, tw, oldH, oldH * 0.45); ctx.fill();
    ctx.fillStyle = "#fffdf0";
    fitText(ctx, "السعر قبل الخصم", tw - 14, Math.max(14, Math.min(big ? 38 : 32, oldH * 0.55)), 900);
    ctx.fillText("السعر قبل الخصم", tx + tw / 2, priceY + oldH * 0.29);
    fitText(ctx, `${it.oldPrice} جنيه`, tw - 14, Math.max(13, Math.min(big ? 34 : 28, oldH * 0.39)), 800);
    const oldPriceY = priceY + oldH * 0.72;
    const oldPriceText = `${it.oldPrice} جنيه`;
    ctx.fillText(oldPriceText, tx + tw / 2, oldPriceY);
    const oldTextWidth = ctx.measureText(oldPriceText).width;
    ctx.strokeStyle = "#fffdf0"; ctx.lineWidth = Math.max(2, oldH * 0.035);
    ctx.beginPath(); ctx.moveTo(tx + (tw + oldTextWidth) / 2, oldPriceY); ctx.lineTo(tx + (tw - oldTextWidth) / 2, oldPriceY); ctx.stroke();
  }
  const oldH = hasOld ? priceH * 0.46 : 0;
  const newY = hasOld ? priceY + oldH + priceH * 0.04 : priceY;
  const newH = hasOld ? priceH * 0.5 : priceH;
  ctx.fillStyle = C.gold; rr(ctx, tx, newY, tw, newH, Math.min(20, newH * 0.24)); ctx.fill();
  ctx.fillStyle = C.green;
  const discountLabel = hasOld ? "السعر بعد الخصم" : "السعر";
  fitText(ctx, discountLabel, tw - 16, Math.max(14, Math.min(big ? 40 : 34, newH * 0.5)), 900);
  ctx.fillText(discountLabel, tx + tw / 2, newY + newH * 0.27);
  ctx.fillStyle = C.red;
  const newLine = `${it.price} جنيه`;
  fitText(ctx, newLine, tw - 16, Math.max(14, Math.min(big ? 50 : 40, newH * 0.44)), 900);
  ctx.fillText(newLine, tx + tw / 2, newY + newH * 0.72);
}

function drawVerticalCard(ctx: CanvasRenderingContext2D, it: AdItem, img: HTMLImageElement | null, x: number, y: number, w: number, h: number) {
  const border = Math.max(5, w * 0.012);
  ctx.fillStyle = C.card; rr(ctx, x, y, w, h, Math.min(28, w * 0.055)); ctx.fill();
  ctx.lineWidth = border; ctx.strokeStyle = C.yellowBorder; ctx.stroke();
  const pad = Math.max(10, w * 0.04);
  const imageX = x + pad;
  const imageY = y + pad;
  const imageW = w - pad * 2;
  const imageH = h * 0.34;
  ctx.fillStyle = C.muted; rr(ctx, imageX, imageY, imageW, imageH, Math.min(18, w * 0.035)); ctx.fill();
  if (img) {
    const mode = it.imageFit ?? "contain";
    const ratio = mode === "cover"
      ? Math.max((imageW - pad) / img.width, (imageH - pad) / img.height)
      : Math.min((imageW - pad) / img.width, (imageH - pad) / img.height);
    const imageDrawW = img.width * ratio;
    const imageDrawH = img.height * ratio;
    ctx.save();
    rr(ctx, imageX, imageY, imageW, imageH, Math.min(18, w * 0.035)); ctx.clip();
    ctx.drawImage(img, imageX + (imageW - imageDrawW) / 2, imageY + (imageH - imageDrawH) / 2, imageDrawW, imageDrawH);
    ctx.restore();
  } else {
    ctx.fillStyle = C.green; ctx.font = `700 ${Math.max(16, Math.min(30, w * 0.05))}px ${FONT}`;
    ctx.fillText("صورة المنتج", imageX + imageW / 2, imageY + imageH / 2);
  }

  const hasOld = !!it.oldPrice && Number(it.oldPrice) > Number(it.price);
  const textY = y + h * 0.46;
  ctx.fillStyle = C.green;
  fitText(ctx, it.name, w - pad * 2, Math.max(16, Math.min(36, h * 0.08)), 900);
  ctx.fillText(it.name, x + w / 2, textY);
  if (it.size) {
    fitText(ctx, it.size, w - pad * 2, Math.max(13, Math.min(24, h * 0.05)), 800);
    ctx.fillText(it.size, x + w / 2, y + h * 0.53);
  }

  const priceX = x + pad;
  const priceW = w - pad * 2;
  if (hasOld) {
    const oldY = y + h * 0.59;
    const oldH = h * 0.17;
    ctx.fillStyle = C.green; rr(ctx, priceX, oldY, priceW, oldH, oldH * 0.28); ctx.fill();
    ctx.fillStyle = "#fffdf0";
    fitText(ctx, "السعر قبل الخصم", priceW - 12, Math.max(14, Math.min(36, oldH * 0.4)), 900);
    ctx.fillText("السعر قبل الخصم", x + w / 2, oldY + oldH * 0.25);
    const oldPriceText = `${it.oldPrice} جنيه`;
    fitText(ctx, oldPriceText, priceW - 12, Math.max(13, Math.min(30, oldH * 0.4)), 800);
    const oldPriceY = oldY + oldH * 0.76;
    ctx.fillText(oldPriceText, x + w / 2, oldPriceY);
    const oldTextWidth = ctx.measureText(oldPriceText).width;
    ctx.strokeStyle = "#fffdf0"; ctx.lineWidth = Math.max(2, oldH * 0.035);
    ctx.beginPath(); ctx.moveTo(x + (w + oldTextWidth) / 2, oldPriceY); ctx.lineTo(x + (w - oldTextWidth) / 2, oldPriceY); ctx.stroke();
  }

  const newY = hasOld ? y + h * 0.78 : y + h * 0.72;
  const newH = hasOld ? h * 0.19 : h * 0.25;
  ctx.fillStyle = C.gold; rr(ctx, priceX, newY, priceW, newH, newH * 0.2); ctx.fill();
  ctx.fillStyle = C.green;
  const newLabel = hasOld ? "السعر بعد الخصم" : "السعر";
  fitText(ctx, newLabel, priceW - 12, Math.max(14, Math.min(38, newH * 0.4)), 900);
  ctx.fillText(newLabel, x + w / 2, newY + newH * 0.25);
  ctx.fillStyle = C.red;
  const newPrice = `${it.price} جنيه`;
  fitText(ctx, newPrice, priceW - 12, Math.max(14, Math.min(40, newH * 0.5)), 900);
  ctx.fillText(newPrice, x + w / 2, newY + newH * 0.73);
}

function drawGalleryCard(ctx: CanvasRenderingContext2D, it: AdItem, img: HTMLImageElement | null, x: number, y: number, w: number, h: number) {
  const border = Math.max(5, w * 0.012);
  const pad = Math.max(12, w * 0.035);
  ctx.fillStyle = C.card; rr(ctx, x, y, w, h, Math.min(26, w * 0.05)); ctx.fill();
  ctx.lineWidth = border; ctx.strokeStyle = C.yellowBorder; ctx.stroke();

  const imageX = x + pad;
  const imageY = y + pad;
  const imageW = w - pad * 2;
  const imageH = h * 0.49;
  ctx.fillStyle = C.muted; rr(ctx, imageX, imageY, imageW, imageH, Math.min(18, w * 0.035)); ctx.fill();
  if (img) {
    const mode = it.imageFit ?? "contain";
    const scale = mode === "cover"
      ? Math.max((imageW - pad) / img.width, (imageH - pad) / img.height)
      : Math.min((imageW - pad) / img.width, (imageH - pad) / img.height);
    const imageDrawW = img.width * scale;
    const imageDrawH = img.height * scale;
    ctx.save();
    rr(ctx, imageX, imageY, imageW, imageH, Math.min(18, w * 0.035)); ctx.clip();
    ctx.drawImage(img, imageX + (imageW - imageDrawW) / 2, imageY + (imageH - imageDrawH) / 2, imageDrawW, imageDrawH);
    ctx.restore();
  } else {
    ctx.fillStyle = C.green; ctx.font = `700 ${Math.max(16, Math.min(30, w * 0.05))}px ${FONT}`;
    ctx.fillText("صورة المنتج", imageX + imageW / 2, imageY + imageH / 2);
  }

  const textW = w - pad * 2;
  const nameY = y + h * 0.59;
  ctx.fillStyle = C.green;
  fitText(ctx, it.name, textW, Math.min(38, h * 0.09), 900);
  ctx.fillText(it.name, x + w / 2, nameY);
  if (it.size) {
    ctx.fillStyle = C.green; fitText(ctx, it.size, textW, Math.min(24, h * 0.055), 800);
    ctx.fillText(it.size, x + w / 2, y + h * 0.66);
  }

  const hasOld = !!it.oldPrice && Number(it.oldPrice) > Number(it.price);
  const oldY = y + h * (it.size ? 0.69 : 0.66);
  if (hasOld) {
    ctx.fillStyle = C.green; rr(ctx, imageX, oldY, imageW, h * 0.12, h * 0.045); ctx.fill();
    ctx.fillStyle = C.card;
    const oldText = `السعر قبل الخصم  ${it.oldPrice} جنيه`;
    fitText(ctx, oldText, imageW - 16, Math.min(25, h * 0.065), 900);
    ctx.fillText(oldText, x + w / 2, oldY + h * 0.06);
  }

  const newY = hasOld ? y + h * 0.83 : y + h * 0.73;
  const newH = y + h - pad - newY;
  ctx.fillStyle = C.gold; rr(ctx, imageX, newY, imageW, newH, Math.min(20, newH * 0.22)); ctx.fill();
  ctx.fillStyle = C.green;
  const newLabel = hasOld ? "السعر بعد الخصم" : "السعر";
  fitText(ctx, newLabel, imageW - 16, Math.min(26, newH * 0.42), 900);
  ctx.fillText(newLabel, x + w / 2, newY + newH * 0.31);
  ctx.fillStyle = C.red;
  const newPrice = `${it.price} جنيه`;
  fitText(ctx, newPrice, imageW - 16, Math.min(40, newH * 0.48), 900);
  ctx.fillText(newPrice, x + w / 2, newY + newH * 0.72);
}

export function buildCaption(o: AdOptions) {
  const lines: string[] = [];
  const intro: Record<AdTemplate, string> = {
    single: "✨ منتج مميز من خير زمان ✨",
    group: "🛒 تشكيلة حلوة مستنياك في خير زمان",
    weekly: "📅 عروض الأسبوع من خير زمان وصلت!",
    discount: "🔥 عروض وخصومات خير زمان 🔥",
    general: "💚 سوبر ماركت خير زمان.. كل اللي بيتك محتاجه في مكان واحد",
    showcase: "🛒 عروض سريعة من خير زمان",
    vertical: "🏷️ اختيارات خير زمان بأسعار مميزة",
    gallery: "🖼️ منتجات وعروض خير زمان",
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