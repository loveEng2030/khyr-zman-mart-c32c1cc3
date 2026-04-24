import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, Plus, Search, Truck, ShieldCheck, Clock, Star, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCart, type Product } from "@/contexts/CartContext";
import { useSoundFx } from "@/contexts/SoundContext";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: HomePage,
});

const QUOTES = [
  "🌾 من قلب القرية إلى بيتك — جودة بسعر زمان",
  "🛒 كل ما تحتاجه يصلك بسرعة وأمان",
  "❤️ ثقتك أمانة وخدمتك شرف",
  "✨ أسعار تنافسية ومنتجات طازة كل يوم",
  "🚚 توصيل سريع لباب البيت",
];

function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [quoteIdx, setQuoteIdx] = useState(0);
  const { add, count } = useCart();
  const { playPop } = useSoundFx();

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) toast.error("تعذر تحميل المنتجات");
        else setProducts((data ?? []) as Product[]);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const t = setInterval(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 3500);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.description ?? "").toLowerCase().includes(q),
    );
  }, [products, search]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-accent/10 to-background py-12">
        <div className="absolute inset-0 -z-0 opacity-30">
          <div className="absolute top-10 left-10 h-32 w-32 rounded-full bg-primary/20 blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-10 h-40 w-40 rounded-full bg-accent/30 blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div className="container relative mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-accent-foreground mb-3 animate-fade-in">
            <Sparkles className="h-3.5 w-3.5" />
            أسعار اليوم • منتجات طازة
          </div>
          <h1 className="text-3xl font-extrabold text-foreground sm:text-5xl animate-fade-in">
            سوبر ماركت <span className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">خير زمان</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            إدارة: سامح الليثي
          </p>

          {/* Rotating quote */}
          <div className="mt-4 h-7 overflow-hidden">
            <p
              key={quoteIdx}
              className="text-sm font-semibold text-primary sm:text-base animate-fade-in"
            >
              {QUOTES[quoteIdx]}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <a
              href="#products"
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:scale-105 hover:bg-primary/90"
            >
              تسوق الآن
            </a>
            {count > 0 && (
              <Link
                to="/cart"
                className="rounded-full border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground transition-all hover:scale-105 hover:border-primary"
              >
                السلة ({count})
              </Link>
            )}
          </div>

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-3 max-w-2xl mx-auto">
            {[
              { icon: Truck, label: "توصيل سريع", desc: "لباب البيت" },
              { icon: ShieldCheck, label: "ضمان الجودة", desc: "منتجات أصلية" },
              { icon: Clock, label: "خدمة 7 أيام", desc: "كل أيام الأسبوع" },
            ].map((f, i) => (
              <div
                key={f.label}
                className="rounded-xl border border-border bg-card/60 backdrop-blur-sm p-3 text-center transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] animate-fade-in"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <f.icon className="mx-auto h-5 w-5 text-primary" />
                <div className="mt-1 text-xs font-bold text-foreground">{f.label}</div>
                <div className="text-[10px] text-muted-foreground">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" data-tour="catalog" className="container mx-auto px-4 py-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-accent fill-accent" />
            <h2 className="text-xl font-bold text-foreground">منتجاتنا</h2>
            <span className="text-xs text-muted-foreground">({filtered.length})</span>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ابحث عن منتج..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="p-10 text-center text-muted-foreground animate-fade-in">
            {search ? "لم يتم العثور على نتائج" : "لا توجد منتجات حالياً"}
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {filtered.map((p, i) => (
              <Card
                key={p.id}
                className="group overflow-hidden border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)] hover:border-primary/30 animate-fade-in"
                style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
              >
                <div className="relative aspect-square overflow-hidden bg-muted">
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <ShoppingCart className="h-10 w-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <div className="p-3">
                  <div className="line-clamp-1 text-sm font-semibold text-foreground">{p.name}</div>
                  {p.description && (
                    <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{p.description}</div>
                  )}
                  {p.original_price && Number(p.original_price) > Number(p.price) ? (
                    <div className="mt-2 rounded-lg bg-muted/50 p-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">قبل الخصم:</span>
                        <span className="text-muted-foreground line-through font-semibold">
                          {Number(p.original_price).toFixed(2)} ج.م
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-0.5">
                        <span className="font-bold text-success">بعد الخصم:</span>
                        <span className="text-base font-extrabold text-primary leading-none">
                          {Number(p.price).toFixed(2)} <span className="text-[10px]">ج.م</span>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 text-base font-bold text-primary">
                      {Number(p.price).toFixed(2)} <span className="text-xs">ج.م</span>
                    </div>
                  )}
                  <div className="mt-2 flex items-center justify-end">
                    <motion.div whileTap={{ scale: 0.85 }} whileHover={{ scale: 1.05 }}>
                      <Button
                        size="sm"
                        data-tour={i === 0 ? "add-to-cart" : undefined}
                        onClick={() => {
                          add(p);
                          playPop();
                          toast.success(`تمت إضافة ${p.name}`);
                        }}
                        className="h-8 gap-1 px-2.5"
                      >
                        <Plus className="h-4 w-4" />
                        إضافة
                      </Button>
                    </motion.div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Bottom banner */}
      <section className="container mx-auto px-4 pb-12">
        <div className="rounded-2xl bg-gradient-to-r from-primary via-primary-glow to-accent p-6 text-center text-primary-foreground shadow-[var(--shadow-soft)]">
          <h3 className="text-lg font-bold sm:text-xl">🎉 طلبك يصلك في أسرع وقت</h3>
          <p className="mt-1 text-sm opacity-95">ادفع كاش عند الاستلام أو عبر فودافون كاش — اختار الأنسب ليك</p>
        </div>
      </section>
    </div>
  );
}
