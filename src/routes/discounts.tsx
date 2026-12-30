import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Flame, Plus, RefreshCw, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart, type Product } from "@/contexts/CartContext";
import { getDiscountAmount, rankDiscountedProducts } from "@/lib/discounts";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/discounts")({
  head: () => ({
    meta: [
      { title: "أكبر التخفيضات | سوبر ماركت خير زمان" },
      { name: "description", content: "تصفح المنتجات المخفضة في خير زمان، مرتبة حسب أكبر مبلغ توفير بالجنيه." },
      { property: "og:title", content: "أكبر التخفيضات | سوبر ماركت خير زمان" },
      { property: "og:description", content: "تصفح المنتجات المخفضة في خير زمان، مرتبة حسب أكبر مبلغ توفير بالجنيه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DiscountsPage,
});

function DiscountsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { add } = useCart();

  useEffect(() => {
    let active = true;
    setLoading(true);

    void (async () => {
      try {
        const { data, error } = await supabase.rpc("get_catalog_products");
        if (!active) return;
        if (error) {
          setLoadError(true);
          toast.error("تعذر تحميل التخفيضات");
        } else {
          setProducts((data ?? []) as Product[]);
          setLoadError(false);
        }
        setLoading(false);
      } catch {
        if (!active) return;
        setLoadError(true);
        setLoading(false);
        toast.error("تعذر تحميل التخفيضات");
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const discountedProducts = useMemo(() => rankDiscountedProducts(products), [products]);

  return (
    <div className="container mx-auto max-w-6xl px-4 py-6 sm:py-10">
      <Link to="/" className="mb-5 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowRight className="h-4 w-4" /> الرجوع للمتجر
      </Link>

      <section className="mb-7 overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-bold">
              <Flame className="h-4 w-4" /> وفر أكتر مع خير زمان
            </div>
            <h1 className="text-2xl font-extrabold sm:text-4xl">أكبر التخفيضات</h1>
            <p className="mt-2 text-sm text-primary-foreground/85 sm:text-base">
              مرتبة حسب أكبر مبلغ توفير بالجنيه — السعر قبل الخصم وبعده واضحين لكل منتج.
            </p>
          </div>
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setRefreshKey((key) => key + 1)}
            aria-label="تحديث التخفيضات"
            title="تحديث التخفيضات"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </section>

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">المنتجات المخفضة</h2>
        {!loading && <span className="text-sm text-muted-foreground">{discountedProducts.length} منتج</span>}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : loadError ? (
        <Card className="p-8 text-center">
          <p className="mb-4 text-muted-foreground">حصلت مشكلة أثناء تحميل المنتجات.</p>
          <Button onClick={() => setRefreshKey((key) => key + 1)}>حاول مرة أخرى</Button>
        </Card>
      ) : discountedProducts.length === 0 ? (
        <Card className="p-10 text-center">
          <Flame className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="font-semibold">لا توجد منتجات عليها تخفيض حاليًا</p>
          <Link to="/" className="mt-4 inline-block text-sm font-bold text-primary hover:underline">تصفح كل المنتجات</Link>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {discountedProducts.map((product) => (
            <DiscountProductCard key={product.id} product={product} onAdd={() => add(product)} />
          ))}
        </div>
      )}
    </div>
  );
}

function DiscountProductCard({ product, onAdd }: { product: Product; onAdd: () => void }) {
  const saving = getDiscountAmount(product);

  return (
    <Card className="overflow-hidden border-border bg-card transition-shadow hover:shadow-[var(--shadow-soft)]">
      <Link to="/product/$id" params={{ id: product.id }} className="block">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              decoding="async"
              width={400}
              height={400}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ShoppingCart className="h-10 w-10" />
            </div>
          )}
          <span className="absolute start-2 top-2 rounded-full bg-destructive px-2.5 py-1 text-xs font-extrabold text-destructive-foreground shadow-sm">
            وفر {saving.toFixed(2)} ج.م
          </span>
        </div>
      </Link>

      <div className="p-3">
        <Link to="/product/$id" params={{ id: product.id }} className="line-clamp-2 min-h-10 text-sm font-bold text-foreground hover:text-primary">
          {product.name}
        </Link>
        <div className="mt-2 rounded-lg bg-muted/50 p-2">
          <div className="flex items-center justify-between gap-1 text-xs text-muted-foreground">
            <span>قبل الخصم</span>
            <span className="font-semibold line-through">{Number(product.original_price).toFixed(2)} ج.م</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-1">
            <span className="text-xs font-bold text-primary">بعد الخصم</span>
            <span className="text-lg font-extrabold leading-none text-destructive">
              {Number(product.price).toFixed(2)} <span className="text-[10px]">ج.م</span>
            </span>
          </div>
        </div>
        <Button size="sm" className="mt-2 h-9 w-full gap-1" onClick={onAdd}>
          <Plus className="h-4 w-4" /> أضف للسلة
        </Button>
      </div>
    </Card>
  );
}