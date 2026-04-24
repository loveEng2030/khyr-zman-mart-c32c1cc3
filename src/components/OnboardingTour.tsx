import { useEffect, useState } from "react";
import { Joyride, STATUS, type EventData, type Step } from "react-joyride";

const STORAGE_KEY = "khayr-zaman-tour-done";

const STEPS: Step[] = [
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

export function OnboardingTour() {
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(STORAGE_KEY)) return;
    const t = setTimeout(() => setRun(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const handleEvent = (data: EventData) => {
    if (data.status === STATUS.FINISHED || data.status === STATUS.SKIPPED) {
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
