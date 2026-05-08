import { useEffect, useRef } from "react";
import { toast } from "sonner";

const SALAWAT = [
  "اللهم صلِّ وسلم على نبينا محمد ﷺ",
  "اللهم صلِّ على محمد وعلى آل محمد كما صليت على إبراهيم",
  "صلى الله عليه وسلم تسليماً كثيراً",
];

const ATHKAR_MORNING = [
  "🌅 أصبحنا وأصبح الملك لله، والحمد لله",
  "🌅 سبحان الله وبحمده، عدد خلقه ورضا نفسه",
  "🌅 اللهم بك أصبحنا وبك أمسينا وبك نحيا",
  "🌅 لا إله إلا الله وحده لا شريك له",
];

const ATHKAR_EVENING = [
  "🌙 أمسينا وأمسى الملك لله، والحمد لله",
  "🌙 اللهم ما أمسى بي من نعمة فمنك وحدك",
  "🌙 أعوذ بكلمات الله التامات من شر ما خلق",
  "🌙 سبحان الله والحمد لله ولا إله إلا الله والله أكبر",
];

const AYAT_HADITH = [
  { t: "آية اليوم", text: "﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا﴾", src: "الطلاق: 2" },
  { t: "آية اليوم", text: "﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾", src: "الشرح: 6" },
  { t: "آية اليوم", text: "﴿وَبَشِّرِ الصَّابِرِينَ﴾", src: "البقرة: 155" },
  { t: "حديث اليوم", text: "«الكلمة الطيبة صدقة»", src: "متفق عليه" },
  { t: "حديث اليوم", text: "«من لا يرحم لا يُرحم»", src: "متفق عليه" },
  { t: "حديث اليوم", text: "«إنما الأعمال بالنيات»", src: "متفق عليه" },
  { t: "حديث اليوم", text: "«البركة في البكور»", src: "رواه أبو داود" },
];

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

const showSalawat = () => {
  toast(pick(SALAWAT), {
    description: "اضغط على ﷺ للصلاة عليه",
    duration: 8000,
    action: {
      label: "ﷺ صليت",
      onClick: () => toast.success("تقبّل الله 🤍"),
    },
  });
};

const showAthkar = () => {
  const hour = new Date().getHours();
  const list = hour >= 5 && hour < 16 ? ATHKAR_MORNING : ATHKAR_EVENING;
  toast(pick(list), { duration: 6000 });
};

const showAyahHadith = () => {
  const item = pick(AYAT_HADITH);
  toast(item.text, {
    description: `${item.t} — ${item.src}`,
    duration: 9000,
  });
};

const REMINDERS = [showSalawat, showAthkar, showAyahHadith];

export function IslamicReminders() {
  const idx = useRef(0);
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    shown.current = true;

    // First reminder after 20s of browsing
    const first = setTimeout(() => {
      showSalawat();
    }, 20_000);

    // Then rotate every 4 minutes
    const interval = setInterval(() => {
      const fn = REMINDERS[idx.current % REMINDERS.length];
      idx.current += 1;
      fn();
    }, 4 * 60 * 1000);

    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, []);

  return null;
}
