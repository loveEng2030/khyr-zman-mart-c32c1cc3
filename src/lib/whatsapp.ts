export const buildWhatsAppAppUrl = (phone: string, text = "") => {
  const params = new URLSearchParams({ phone: phone.replace(/\D/g, "") });
  if (text.trim()) params.set("text", text);
  return `whatsapp://send?${params.toString()}`;
};

export const buildWhatsAppFallbackUrl = (phone: string, text = "") => {
  const encodedText = text.trim() ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${phone.replace(/\D/g, "")}${encodedText}`;
};

export const openWhatsAppApp = (phone: string, text = "") => {
  const appUrl = buildWhatsAppAppUrl(phone, text);
  const fallbackUrl = buildWhatsAppFallbackUrl(phone, text);

  window.location.href = appUrl;

  window.setTimeout(() => {
    if (document.visibilityState === "visible") {
      window.location.href = fallbackUrl;
    }
  }, 1400);
};