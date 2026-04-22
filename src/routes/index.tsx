import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShoppingCart, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart, type Product } from "@/contexts/CartContext";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { add, count } = useCart();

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

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/10 to-background py-10">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-extrabold text-foreground sm:text-4xl">سوبر ماركت خير زمان</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            إدارة: سامح الليثي · تسوق أفضل المنتجات بأسعار مميزة
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <a
              href="#products"
              className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)]"
            >
              تسوق الآن
            </a>
            {count > 0 && (
              <Link to="/cart" className="rounded-full border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground">
                السلة ({count})
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="container mx-auto px-4 py-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">المنتجات</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <Card className="p-10 text-center text-muted-foreground">
            لا توجد منتجات حالياً. يضيف الأدمن المنتجات قريباً.
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {products.map((p) => (
              <Card
                key={p.id}
                className="group overflow-hidden border-border bg-card transition-transform hover:-translate-y-0.5 hover:shadow-[var(--shadow-soft)]"
              >
                <div className="aspect-square overflow-hidden bg-muted">
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <ShoppingCart className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <div className="line-clamp-1 text-sm font-semibold text-foreground">{p.name}</div>
                  {p.description && (
                    <div className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{p.description}</div>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="text-base font-bold text-primary">
                      {Number(p.price).toFixed(2)} <span className="text-xs">ج.م</span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        add(p);
                        toast.success(`تمت إضافة ${p.name}`);
                      }}
                      className="h-8 gap-1 px-2.5"
                    >
                      <Plus className="h-4 w-4" />
                      إضافة
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
