import { Phone, MessageCircle, MapPin, Facebook, Smartphone } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-gradient-to-b from-card to-muted/40">
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-lg font-bold text-foreground">🛒 سوبر ماركت خير زمان</h3>
            <p className="text-sm text-muted-foreground">إدارة: سامح الليثي</p>
            <p className="mt-2 text-sm font-medium text-primary">"من قلب القرية إلى بيتك — جودة بسعر زمان"</p>
            <p className="mt-2 text-xs text-muted-foreground">كل ما تحتاجه يصلك بسرعة وأمان</p>
          </div>

          <div className="space-y-2.5 text-sm">
            <a
              href="tel:01278110854"
              className="flex items-center gap-2 text-foreground transition-colors hover:text-primary"
            >
              <Phone className="h-4 w-4" />
              <span dir="ltr">01278110854</span>
              <span className="text-muted-foreground">- اتصال</span>
            </a>
            <a
              href="https://wa.me/201278110854"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-foreground transition-colors hover:text-primary"
            >
              <MessageCircle className="h-4 w-4" />
              <span dir="ltr">01278110854</span>
              <span className="text-muted-foreground">- واتساب</span>
            </a>
            <a
              href="https://www.facebook.com/khyr.zman.288094"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-foreground transition-colors hover:text-primary"
            >
              <Facebook className="h-4 w-4" />
              صفحة الفيسبوك
            </a>
            <a
              href="https://maps.app.goo.gl/ZL1hHbPzfMsTiziEA?g_st=ac"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 text-foreground transition-colors hover:text-primary"
            >
              <MapPin className="h-4 w-4" />
              الموقع على الخريطة
            </a>
            <div className="flex items-center gap-2 text-foreground">
              <Smartphone className="h-4 w-4" />
              <span>فودافون كاش:</span>
              <span dir="ltr" className="font-semibold">01070873294</span>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
          تم التصميم by بشمهندس عمرو بن فتحي الليثي
        </div>
      </div>
    </footer>
  );
}
