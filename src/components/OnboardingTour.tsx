import { useEffect, useState } from "react";
import Joyride, { CallBackProps, STATUS, Step } from "react-joyride";

const STORAGE_KEY = "khayr-zaman-tour-done";

const STEPS: Step[] = [
  {
    target: '[data-tour="catalog"]',
    content:
      "👋 أهلاً بيك في خير زمان! دي قائمة المنتجات — اتصفح وابحث عن أي حاجة تحتاجها.",
    disableBeacon: true,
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

export function OnboardingTour() {
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const done = localStorage.getItem(STORAGE_KEY);
    if (done) return;
    // Wait a moment for products to render
    const t = setTimeout(() => setRun(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const handleCallback = (data: CallBackProps) => {
    const { status } = data;
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      localStorage.setItem(STORAGE_KEY, "1");
      setRun(false);
    }
  };

  if (!run) return null;

  return (
    <Joyride
      steps={STEPS}
      run={run}
      continuous
      showSkipButton
      showProgress
      callback={handleCallback}
      locale={{
        back: "السابق",
        close: "إغلاق",
        last: "تمام",
        next: "التالي",
        skip: "تخطي",
      }}
      styles={{
        options: {
          primaryColor: "hsl(var(--primary))",
          textColor: "hsl(var(--foreground))",
          backgroundColor: "hsl(var(--card))",
          arrowColor: "hsl(var(--card))",
          overlayColor: "rgba(0,0,0,0.55)",
          zIndex: 10000,
        },
        tooltip: {
          borderRadius: 16,
          padding: 16,
          fontFamily: "Cairo, sans-serif",
          textAlign: "right",
          direction: "rtl",
        },
        buttonNext: {
          borderRadius: 999,
          padding: "8px 18px",
          fontWeight: 700,
        },
        buttonBack: {
          color: "hsl(var(--muted-foreground))",
          marginInlineEnd: 8,
        },
        buttonSkip: {
          color: "hsl(var(--muted-foreground))",
          fontWeight: 600,
        },
      }}
    />
  );
}
