type WhatsAppOpenOptions = {
  fallbackDelay?: number;
  targetWindow?: Window | null;
};

const cleanPhone = (phone: string) => phone.replace(/\D/g, "");

const normalizeWhatsAppPhone = (phone: string) => {
  const cleaned = cleanPhone(phone);
  if (cleaned.startsWith("0")) return `20${cleaned.slice(1)}`;
  return cleaned;
};

export const buildWhatsAppAppUrl = (phone: string, text = "") => {
  const encodedText = text.trim() ? `&text=${encodeURIComponent(text)}` : "";
  return `whatsapp://send?phone=${normalizeWhatsAppPhone(phone)}${encodedText}`;
};

export const buildWhatsAppFallbackUrl = (phone: string, text = "") => {
  const encodedText = text.trim() ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${normalizeWhatsAppPhone(phone)}${encodedText}`;
};

export const openWhatsAppApp = (phone: string, text = "", options: WhatsAppOpenOptions = {}) => {
  const appUrl = buildWhatsAppAppUrl(phone, text);
  const fallbackUrl = buildWhatsAppFallbackUrl(phone, text);
  const target = options.targetWindow ?? window;
  let leftPage = false;

  const cleanup = () => {
    window.removeEventListener("pagehide", markLeftPage);
    document.removeEventListener("visibilitychange", markHidden);
  };

  const markLeftPage = () => {
    leftPage = true;
    cleanup();
  };

  const markHidden = () => {
    if (document.visibilityState === "hidden") markLeftPage();
  };

  window.addEventListener("pagehide", markLeftPage, { once: true });
  document.addEventListener("visibilitychange", markHidden);
  target.location.href = appUrl;

  window.setTimeout(() => {
    cleanup();
    if (!leftPage && document.visibilityState === "visible") {
      target.location.href = fallbackUrl;
    }
  }, options.fallbackDelay ?? 1800);
};