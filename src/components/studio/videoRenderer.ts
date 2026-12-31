import storeLogo from "@/assets/logo.webp";
import { loadImage } from "./adRenderer";

interface ProductVideoInput {
  name: string;
  price: string;
  oldPrice: string;
  imageUrl: string;
}

interface ProductVideoContact {
  phone: string;
  whatsapp: string;
  address: string;
  cash: string;
}

interface ProductVideoScene {
  product: ProductVideoInput;
  brand: string;
  tagline: string;
  contact: ProductVideoContact;
}

const WIDTH = 720;
const HEIGHT = 1280;
const DURATION_MS = 8500;
const COLORS = { lemon: "#f8facd", green: "#064c27", deepGreen: "#043d20", gold: "#ffd21f", red: "#c91424", card: "#fffdf0" };
const FONT = "Cairo, Tahoma, sans-serif";

function ease(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return 1 - (1 - x) ** 3;
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, size: number, weight = 800) {
  let fontSize = size;
  ctx.font = `${weight} ${fontSize}px ${FONT}`;
  while (ctx.measureText(text).width > maxWidth && fontSize > 18) {
    fontSize -= 2;
    ctx.font = `${weight} ${fontSize}px ${FONT}`;
  }
}

function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, size: number, color: string, weight = 800) {
  ctx.fillStyle = color;
  fitFont(ctx, text, maxWidth, size, weight);
  ctx.fillText(text, x, y, maxWidth);
}

function drawFrame(ctx: CanvasRenderingContext2D, scene: ProductVideoScene, image: HTMLImageElement, logo: HTMLImageElement | null, progress: number) {
  const brandIn = ease(progress / 0.12);
  const photoIn = ease((progress - 0.08) / 0.24);
  const priceIn = ease((progress - 0.4) / 0.2);
  const footerIn = ease((progress - 0.72) / 0.18);

  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = COLORS.lemon;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = COLORS.green;
  ctx.fillRect(0, 0, WIDTH, 18);

  ctx.save();
  ctx.globalAlpha = brandIn;
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(96, 100, 54, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.card;
    ctx.fill();
    ctx.clip();
    const crop = Math.min(logo.width, logo.height);
    ctx.drawImage(logo, (logo.width - crop) / 2, (logo.height - crop) / 2, crop, crop, 42, 46, 108, 108);
    ctx.restore();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(96, 100, 54, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  drawText(ctx, scene.brand, 410, 98, 480, 66, COLORS.green, 900);

  ctx.fillStyle = COLORS.red;
  ctx.beginPath();
  ctx.roundRect(64, 185, 592, 94, 30);
  ctx.fill();
  drawText(ctx, "عروض خير زمان", WIDTH / 2, 232, 540, 52, COLORS.gold, 900);

  if (scene.tagline) {
    ctx.fillStyle = COLORS.green;
    ctx.beginPath();
    ctx.roundRect(108, 306, 504, 64, 26);
    ctx.fill();
    drawText(ctx, scene.tagline, WIDTH / 2, 338, 468, 30, COLORS.card, 800);
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = photoIn;
  ctx.translate(WIDTH / 2, 625 + (1 - photoIn) * 55);
  const pulse = 0.98 + Math.sin(progress * Math.PI * 7) * 0.012;
  ctx.scale(pulse, pulse);
  ctx.translate(-WIDTH / 2, -625);
  ctx.shadowColor = "rgba(4,61,32,0.2)";
  ctx.shadowBlur = 28;
  ctx.fillStyle = COLORS.card;
  ctx.beginPath();
  ctx.roundRect(72, 405, 576, 448, 34);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(98, 430, 524, 398, 26);
  ctx.clip();
  const scale = Math.min(500 / image.width, 370 / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(image, WIDTH / 2 - drawWidth / 2, 629 - drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = priceIn;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  ctx.fillStyle = COLORS.green;
  ctx.beginPath();
  ctx.roundRect(90, 875, 540, 76, 24);
  ctx.fill();
  drawText(ctx, scene.product.name, WIDTH / 2, 913, 490, 38, COLORS.card, 900);

  const hasOldPrice = !!scene.product.oldPrice && Number(scene.product.oldPrice) > Number(scene.product.price);
  if (hasOldPrice) {
    ctx.fillStyle = COLORS.deepGreen;
    ctx.beginPath();
    ctx.roundRect(128, 974, 464, 62, 22);
    ctx.fill();
    drawText(ctx, `قبل الخصم: ${scene.product.oldPrice} ج.م`, WIDTH / 2, 1005, 424, 30, COLORS.card, 800);
  }
  const priceY = hasOldPrice ? 1052 : 974;
  const priceHeight = hasOldPrice ? 92 : 114;
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.roundRect(88, priceY, 544, priceHeight, 28);
  ctx.fill();
  drawText(ctx, hasOldPrice ? "السعر بعد الخصم" : "السعر", WIDTH / 2, priceY + priceHeight * 0.3, 500, 26, COLORS.green, 900);
  drawText(ctx, `${scene.product.price} ج.م`, WIDTH / 2, priceY + priceHeight * 0.7, 500, 42, COLORS.red, 900);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = footerIn;
  ctx.fillStyle = COLORS.deepGreen;
  ctx.fillRect(0, 1165, WIDTH, 115);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 1165, WIDTH, 7);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  const whatsapp = scene.contact.whatsapp || scene.contact.phone;
  const contactLine = [whatsapp ? `واتساب ${whatsapp}` : "", scene.contact.cash ? `فودافون كاش ${scene.contact.cash}` : ""]
    .filter(Boolean)
    .join("  •  ");
  if (contactLine) drawText(ctx, contactLine, WIDTH / 2, 1205, 660, 25, COLORS.gold, 800);
  if (scene.contact.address) drawText(ctx, scene.contact.address, WIDTH / 2, 1248, 660, 24, COLORS.card, 700);
  ctx.restore();
}

export async function createProductVideo(canvas: HTMLCanvasElement, scene: ProductVideoScene): Promise<Blob> {
  if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") {
    throw new Error("إنشاء الفيديو غير مدعوم في هذا المتصفح؛ جرّبه من متصفح حديث");
  }

  const image = await loadImage(scene.product.imageUrl);
  if (!image) throw new Error("تعذر تحميل صورة المنتج؛ حدّث المنتجات أو اختر منتجًا آخر");
  const logo = await loadImage(storeLogo);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("تعذر تجهيز مساحة رسم الفيديو");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  try { await document.fonts.load("900 42px Cairo"); } catch { /* Use the system Arabic font if Cairo is unavailable. */ }

  const supportedTypes = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  const mimeType = supportedTypes.find((type) => MediaRecorder.isTypeSupported(type));
  if (!mimeType) throw new Error("المتصفح لا يدعم صيغة فيديو قابلة للتنزيل");

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
  const chunks: BlobPart[] = [];

  return new Promise<Blob>((resolve, reject) => {
    let frameId = 0;
    let settled = false;
    const stopTracks = () => stream.getTracks().forEach((track) => track.stop());
    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(frameId);
      if (recorder.state !== "inactive") recorder.stop();
      stopTracks();
      reject(error);
    };

    recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data); };
    recorder.onerror = () => fail(new Error("حصلت مشكلة أثناء تسجيل الفيديو؛ حاول مرة تانية"));
    recorder.onstop = () => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(frameId);
      stopTracks();
      const blob = new Blob(chunks, { type: recorder.mimeType || mimeType });
      if (blob.size === 0) reject(new Error("ملف الفيديو فاضي؛ حاول إنشاءه مرة تانية"));
      else resolve(blob);
    };

    try {
      recorder.start(250);
      const startedAt = performance.now();
      const paint = (now: number) => {
        if (settled || recorder.state !== "recording") return;
        const elapsed = now - startedAt;
        const progress = Math.min(elapsed / DURATION_MS, 1);
        try {
          drawFrame(ctx, scene, image, logo, progress);
        } catch {
          fail(new Error("تعذر رسم أحد مشاهد الفيديو"));
          return;
        }
        if (progress >= 1) recorder.stop();
        else frameId = requestAnimationFrame(paint);
      };
      drawFrame(ctx, scene, image, logo, 0);
      frameId = requestAnimationFrame(paint);
    } catch {
      fail(new Error("تعذر بدء تسجيل الفيديو في هذا المتصفح"));
    }
  });
}