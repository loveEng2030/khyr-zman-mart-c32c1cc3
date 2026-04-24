import { useEffect, useState } from "react";
import { Joyride, STATUS, type EventData, type Step } from "react-joyride";

const HOME_KEY = "khayr-zaman-tour-done";
const CHECKOUT_KEY = "khayr-zaman-checkout-tour-done";

const HOME_STEPS: Step[] = [
  {
    target: '[data-tour="catalog"]',
    content:
      "👋 أهلاً بيك في خير زمان! دي قائمة المنتجات — اتصفح وابحث عن أي حاجة تحتاجها.",
    placement: "top",
  },
  {
    target: '[data-tour="add-to-cart"]',
    content: "➕ اضغط على زر «إضافة» لإضافة أي منتج لسلة المشتريات بتاعتك.",
    placement: "top",
  },
  {
    target: '[data-tour="cart-icon"]',
    content:
      "🛒 من هنا تفتح السلة وتكمل الطلب — وهيتبعت تلقائياً على واتساب لتأكيد التوصيل.",
    placement: "bottom",
  },
];

const CHECKOUT_STEPS: Step[] = [
  {
    target: '[data-tour="delivery-info"]',
    content: "📝 املأ بياناتك بالكامل: الاسم، الهاتف، والعنوان بالتفصيل عشان الموزع يوصلك بسهولة.",
    placement: "bottom",
  },
  {
    target: '[data-tour="payment-method"]',
    content: "💳 اختار طريقة الدفع: فودافون كاش (دفع فوري) أو الدفع كاش عند الاستلام.",
    placement: "top",
  },
  {
    target: '[data-tour="order-summary"]',
    content: "✅ راجع ملخص طلبك ثم اضغط «تأكيد الطلب» — هنحدد موقعك ونبعت الطلب على واتساب فوراً.",
    placement: "left",
  },
];

export function OnboardingTour() {
  const [run, setRun] = useState(false);
  const [steps, setSteps] = useState<Step[]>(HOME_STEPS);
  const [storageKey, setStorageKey] = useState(HOME_KEY);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const path = window.location.pathname;
    const isCheckout = path.startsWith("/checkout");
    const key = isCheckout ? CHECKOUT_KEY : HOME_KEY;
    if (localStorage.getItem(key)) return;
    if (isCheckout) {
      setSteps(CHECKOUT_STEPS);
      setStorageKey(CHECKOUT_KEY);
    } else {
      setSteps(HOME_STEPS);
      setStorageKey(HOME_KEY);
    }
    const t = setTimeout(() => setRun(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const handleEvent = (data: EventData) => {
    if (data.status === STATUS.FINISHED || data.status === STATUS.SKIPPED) {
      localStorage.setItem(storageKey, "1");
      setRun(false);
    }
  };

  if (!run) return null;

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      onEvent={handleEvent}
      locale={{
        back: "السابق",
        close: "إغلاق",
        last: "تمام",
        next: "التالي",
        skip: "تخطي",
      }}
      options={{
        showProgress: true,
        skipBeacon: true,
        buttons: ["skip", "back", "primary"],
        primaryColor: "hsl(142 70% 35%)",
        textColor: "hsl(220 15% 15%)",
        backgroundColor: "#ffffff",
        arrowColor: "#ffffff",
        overlayColor: "rgba(0,0,0,0.55)",
        zIndex: 10000,
      }}
      styles={{
        tooltip: {
          borderRadius: 16,
          padding: 16,
          fontFamily: "Cairo, sans-serif",
          textAlign: "right",
          direction: "rtl",
          boxShadow: "0 20px 50px -10px rgba(0,0,0,0.3)",
        },
        tooltipContent: {
          fontSize: 14,
          lineHeight: 1.7,
        },
        buttonPrimary: {
          borderRadius: 999,
          padding: "8px 18px",
          fontWeight: 700,
          fontFamily: "Cairo, sans-serif",
        },
        buttonBack: {
          color: "hsl(220 8% 50%)",
          marginInlineEnd: 8,
          fontFamily: "Cairo, sans-serif",
        },
        buttonSkip: {
          color: "hsl(220 8% 50%)",
          fontWeight: 600,
          fontFamily: "Cairo, sans-serif",
        },
      }}
    />
  );
}
