import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Copy, Download, Facebook, RefreshCw, Search, Share2, Shuffle, Video, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES } from "@/lib/categories";
import { buildProductVideoCaption, chooseRandomVideoProduct } from "@/lib/marketing-video";
import { toast } from "sonner";
import { buildCaption, renderAd, type AdItem, type AdTemplate, type AdContact } from "./adRenderer";
import { createProductVideo } from "./videoRenderer";

interface P { id: string; name: string; price: number; original_price: number | null; image_url: string | null; category: string | null }

const TEMPLATES: { value: AdTemplate; label: string; headline: string; max: number }[] = [
  { value: "single", label: "إعلان منتج واحد", headline: "عروض خير زمان", max: 1 },
  { value: "group", label: "مجموعة منتجات", headline: "عروض خير زمان", max: 9 },
  { value: "weekly", label: "عروض الأسبوع", headline: "عروض الأسبوع", max: 9 },
  { value: "discount", label: "عروض وخصومات", headline: "خصومات خير زمان", max: 9 },
  { value: "general", label: "إعلان عام للسوبر ماركت", headline: "سوبر ماركت خير زمان", max: 6 },
  { value: "showcase", label: "قائمة عروض سريعة", headline: "تجميعة عروض خير زمان", max: 6 },
  { value: "vertical", label: "بطاقات عمودية", headline: "اختيارات خير زمان", max: 4 },
  { value: "gallery", label: "معرض صور المنتجات", headline: "شوف عروض خير زمان", max: 4 },
];
const SIZES = [{ v: "1080x1080", l: "مربع 1080×1080" }, { v: "1080x1350", l: "رأسي 1080×1350" }];

export function MarketingStudio() {
  const [products, setProducts] = useState<P[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [items, setItems] = useState<AdItem[]>([]);
  const [template, setTemplate] = useState<AdTemplate>("group");
  const [size, setSize] = useState("1080x1350");
  const [brand, setBrand] = useState("خير زمان");
  const [headline, setHeadline] = useState("عروض خير زمان");
  const [tagline, setTagline] = useState("كل احتياجات بيتك بأفضل الأسعار");
  const [contact, setContact] = useState<AdContact>({
    phone: "01278110854", whatsapp: "01278110854",
    facebook: "facebook.com/khyr.zman.288094", address: "باويط شرق البلد",
    cash: "01070873294", siteUrl: "https://khyr-zman-mart.lovable.app",
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoCanvasRef = useRef<HTMLCanvasElement>(null);
  const [caption, setCaption] = useState("");
  const [videoProduct, setVideoProduct] = useState<P | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [creatingVideo, setCreatingVideo] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.rpc("get_catalog_products");
    if (error) return toast.error("تعذر تحميل المنتجات");
    const list = ((data ?? []) as P[]).sort((a, b) => a.name.localeCompare(b.name));
    setProducts(list);
    setVideoProduct((current) => {
      const refreshed = current ? list.find((product) => product.id === current.id && product.image_url) : null;
      return refreshed ?? chooseRandomVideoProduct(list);
    });
    // refresh prices/images of already selected items
    setItems((prev) => prev.map((it) => {
      const p = list.find((x) => x.id === it.id);
      return p ? { ...it, imageUrl: p.image_url } : it;
    }));
  };
  useEffect(() => { load(); }, []);
  useEffect(() => () => { if (videoUrl) URL.revokeObjectURL(videoUrl); }, [videoUrl]);

  const tpl = TEMPLATES.find((t) => t.value === template)!;
  const filtered = useMemo(() => products.filter((p) =>
    (cat === "all" || p.category === cat) && p.name.includes(q.trim())), [products, q, cat]);

  const toggle = (p: P) => {
    if (items.some((i) => i.id === p.id)) return setItems(items.filter((i) => i.id !== p.id));
    if (items.length >= tpl.max) return toast.error(`هذا القالب يسمح بـ ${tpl.max} منتج كحد أقصى`);
    setItems([...items, {
      id: p.id, name: p.name, price: String(Number(p.price)),
      oldPrice: p.original_price ? String(Number(p.original_price)) : "", size: "", imageUrl: p.image_url, imageFit: "cover",
    }]);
  };
  const update = (id: string, patch: Partial<AdItem>) => setItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const move = (idx: number, d: number) => {
    const j = idx + d; if (j < 0 || j >= items.length) return;
    const n = [...items]; [n[idx], n[j]] = [n[j], n[idx]]; setItems(n);
  };
  const changeTemplate = (v: AdTemplate) => {
    const t = TEMPLATES.find((x) => x.value === v)!;
    setTemplate(v); setHeadline(t.headline);
    if (items.length > t.max) setItems(items.slice(0, t.max));
  };

  const [w, h] = size.split("x").map(Number);
  const opts = { template, width: w, height: h, brand, headline, tagline, items, contact };

  useEffect(() => {
    const t = setTimeout(() => { if (canvasRef.current) renderAd(canvasRef.current, opts).catch(() => {}); }, 150);
    setCaption(buildCaption(opts));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(opts)]);

  const missingImg = items.filter((i) => !i.imageUrl);
  const download = async () => {
    if (template !== "general" && items.length === 0) return toast.error("اختر منتجًا واحدًا على الأقل");
    if (missingImg.length) return toast.error(`منتجات بدون صورة: ${missingImg.map((i) => i.name).join("، ")}`);
    const c = canvasRef.current!;
    await renderAd(c, opts);
    c.toBlob((blob) => {
      if (!blob) return toast.error("تعذر إنشاء الصورة");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `khair-zaman-${template}-${Date.now()}.png`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast.success("تم تنزيل الإعلان ✅");
    }, "image/png");
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(caption); toast.success("تم نسخ المنشور"); }
    catch { toast.error("تعذر النسخ، انسخ النص يدويًا"); }
  };
  const shareOnFacebook = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return toast.error("الإعلان لسه بيتجهز");
    if (template !== "general" && items.length === 0) return toast.error("اختر منتجًا واحدًا على الأقل");
    if (missingImg.length) return toast.error(`منتجات بدون صورة: ${missingImg.map((item) => item.name).join("، ")}`);
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(contact.siteUrl)}&quote=${encodeURIComponent(caption)}`;
      const base64 = dataUrl.split(",")[1];
      if (!base64) throw new Error("تعذر تجهيز الصورة");
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const file = new File([bytes], `khair-zaman-${template}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        try {
          await navigator.share({ files: [file], title: "عروض خير زمان", text: caption });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `khair-zaman-${template}-${Date.now()}.png`;
      link.click();
      window.open(shareUrl, "_blank", "noopener,noreferrer");
      try {
        await navigator.clipboard.writeText(caption);
        toast.success("الصورة اتنزّلت والنص اتنسخ؛ أرفقها في منشور فيسبوك");
      } catch {
        toast.success("الصورة اتنزّلت؛ انسخ نص المنشور وأرفق الصورة في فيسبوك");
      }
    } catch {
      toast.error("تعذر تجهيز الإعلان للمشاركة");
    }
  };
  const videoCaption = useMemo(() => videoProduct ? buildProductVideoCaption(videoProduct, contact) : "", [videoProduct, contact]);
  const chooseVideoProduct = () => {
    const selected = chooseRandomVideoProduct(products);
    if (!selected) return toast.error("مفيش منتجات عليها صور صالحة لعمل فيديو");
    setVideoProduct(selected);
    setVideoBlob(null);
    setVideoUrl(null);
  };
  const generateVideo = async () => {
    if (!videoProduct?.image_url) return toast.error("اختار منتج له صورة الأول");
    const canvas = videoCanvasRef.current;
    if (!canvas) return toast.error("تعذر تجهيز مساحة الفيديو");
    setCreatingVideo(true);
    setVideoBlob(null);
    setVideoUrl(null);
    try {
      const blob = await createProductVideo(canvas, {
        product: {
          name: videoProduct.name,
          price: String(Number(videoProduct.price)),
          oldPrice: videoProduct.original_price && Number(videoProduct.original_price) > Number(videoProduct.price)
            ? String(Number(videoProduct.original_price))
            : "",
          imageUrl: videoProduct.image_url,
        },
        brand,
        tagline,
        contact,
      });
      setVideoBlob(blob);
      setVideoUrl(URL.createObjectURL(blob));
      toast.success("الفيديو جاهز للمعاينة والتنزيل 🎬");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر إنشاء الفيديو في هذا المتصفح");
    } finally {
      setCreatingVideo(false);
    }
  };
  const downloadVideo = () => {
    if (!videoUrl || !videoBlob) return toast.error("أنشئ الفيديو الأول");
    const extension = videoBlob.type.includes("mp4") ? "mp4" : "webm";
    const anchor = document.createElement("a");
    anchor.href = videoUrl;
    anchor.download = `khair-zaman-${videoProduct?.id ?? "product"}-${Date.now()}.${extension}`;
    anchor.click();
    toast.success("بدأ تنزيل الفيديو");
  };
  const shareVideo = async () => {
    if (!videoBlob || !videoProduct) return toast.error("أنشئ الفيديو الأول");
    const extension = videoBlob.type.includes("mp4") ? "mp4" : "webm";
    const file = new File([videoBlob], `khair-zaman-${videoProduct.id}.${extension}`, { type: videoBlob.type });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `منتج من ${brand}`, text: videoCaption });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    downloadVideo();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(contact.siteUrl)}&quote=${encodeURIComponent(videoCaption)}`,
      "_blank",
      "noopener,noreferrer",
    );
    try {
      await navigator.clipboard.writeText(videoCaption);
      toast.success("الفيديو اتنزّل والنص اتنسخ؛ ارفعه في منشور فيسبوك");
    } catch {
      toast.success("الفيديو اتنزّل؛ انسخ النص وارفعه في منشور فيسبوك");
    }
  };

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.1fr]" dir="rtl">
      <div className="space-y-4">
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">1. اختر المنتجات ({items.length}/{tpl.max})</h3>
            <Button size="sm" variant="outline" onClick={load}><RefreshCw className="ms-1 h-4 w-4" /> تحديث</Button>
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute end-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم المنتج" />
            </div>
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل التصنيفات</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.emoji} {c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => {
              const on = items.some((i) => i.id === p.id);
              return (
                <button key={p.id} onClick={() => toggle(p)}
                  className={`rounded-lg border-2 p-1 text-xs transition ${on ? "border-primary bg-primary/10" : "border-border"}`}>
                  <div className="aspect-square bg-muted rounded">
                    {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-contain" />
                      : <div className="flex h-full items-center justify-center text-destructive">بدون صورة</div>}
                  </div>
                  <div className="mt-1 line-clamp-1 font-semibold">{p.name}</div>
                  <div className="text-primary">{Number(p.price)} ج</div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <h3 className="font-bold">2. القالب والمقاس</h3>
          <div className="grid grid-cols-2 gap-2">
            <Select value={template} onValueChange={(v) => changeTemplate(v as AdTemplate)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{TEMPLATES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={size} onValueChange={setSize}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{SIZES.map((s) => <SelectItem key={s.v} value={s.v}>{s.l}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <div><Label>الاسم بالأعلى</Label><Input value={brand} onChange={(e) => setBrand(e.target.value)} /></div>
            <div><Label>العنوان (الشريط الأحمر)</Label><Input value={headline} onChange={(e) => setHeadline(e.target.value)} /></div>
            <div><Label>عبارة تسويقية</Label><Input value={tagline} onChange={(e) => setTagline(e.target.value)} /></div>
          </div>
        </Card>

        {items.length > 0 && (
          <Card className="p-4 space-y-2">
            <h3 className="font-bold">3. عدّل الأسعار والنصوص</h3>
            {items.map((it, idx) => (
              <div key={it.id} className="rounded-lg border p-2 space-y-2">
                <div className="flex items-center gap-1">
                  <Input value={it.name} onChange={(e) => update(it.id, { name: e.target.value })} className="flex-1" />
                  <Button size="icon" variant="ghost" onClick={() => move(idx, -1)} aria-label="لأعلى"><ArrowUp className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => move(idx, 1)} aria-label="لأسفل"><ArrowDown className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setItems(items.filter((i) => i.id !== it.id))} aria-label="إزالة"><X className="h-4 w-4" /></Button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div><Label className="text-xs">السعر الحالي</Label><Input inputMode="decimal" value={it.price} onChange={(e) => update(it.id, { price: e.target.value })} /></div>
                  <div><Label className="text-xs">السعر القديم</Label><Input inputMode="decimal" value={it.oldPrice} onChange={(e) => update(it.id, { oldPrice: e.target.value })} placeholder="اختياري" /></div>
                  <div><Label className="text-xs">الوزن/العبوة</Label><Input value={it.size} onChange={(e) => update(it.id, { size: e.target.value })} placeholder="مثلاً 1 كجم" /></div>
                </div>
                <div>
                  <Label className="text-xs">ملاءمة الصورة داخل الإطار</Label>
                  <Select value={it.imageFit ?? "contain"} onValueChange={(value) => update(it.id, { imageFit: value as "contain" | "cover" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cover">ملء الإطار تلقائياً</SelectItem>
                      <SelectItem value="contain">الصورة كاملة بدون قص</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {!it.imageUrl && <p className="text-xs text-destructive">⚠️ هذا المنتج بدون صورة — أضف صورة من تبويب المنتجات</p>}
              </div>
            ))}
          </Card>
        )}

        <Card className="p-4 space-y-2">
          <h3 className="font-bold">بيانات التواصل في الإعلان</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            <div><Label className="text-xs">رقم الاتصال</Label><Input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
            <div><Label className="text-xs">واتساب</Label><Input value={contact.whatsapp} onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })} /></div>
            <div><Label className="text-xs">فيسبوك</Label><Input value={contact.facebook} onChange={(e) => setContact({ ...contact, facebook: e.target.value })} /></div>
            <div><Label className="text-xs">العنوان</Label><Input value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} placeholder="اكتب عنوان المحل" /></div>
            <div><Label className="text-xs">فودافون كاش</Label><Input value={contact.cash} onChange={(e) => setContact({ ...contact, cash: e.target.value })} /></div>
            <div><Label className="text-xs">رابط موقع المتجر للـ QR</Label><Input value={contact.siteUrl} onChange={(e) => setContact({ ...contact, siteUrl: e.target.value })} /></div>
          </div>
        </Card>
      </div>

      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Card className="p-3">
          <h3 className="mb-2 font-bold">4. المعاينة (نفس الصورة النهائية)</h3>
          <canvas ref={canvasRef} className="mx-auto h-auto w-full max-w-md rounded-lg border" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button className="w-full" size="lg" onClick={download}>
              <Download className="ms-1 h-5 w-5" /> تنزيل الإعلان
            </Button>
            <Button className="w-full" size="lg" variant="secondary" onClick={shareOnFacebook}>
              <Facebook className="ms-1 h-5 w-5" /> مشاركة فيسبوك
            </Button>
          </div>
        </Card>
        <Card className="p-3 space-y-2">
          <h3 className="font-bold">5. نص المنشور</h3>
          <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={10} />
          <Button variant="secondary" className="w-full" onClick={copy}><Copy className="ms-1 h-4 w-4" /> نسخ المنشور</Button>
        </Card>
        <Card className="space-y-3 p-4">
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            <h3 className="font-bold">6. فيديو منتج عشوائي</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            فيديو رأسي متحرك من صورة وسعر المنتج المسجلين؛ راجع السعر قبل تنزيله، ثم شاركه بنفسك على فيسبوك.
          </p>
          {videoProduct ? (
            <div className="rounded-lg border bg-muted/40 p-3 text-sm">
              <div className="font-bold">{videoProduct.name}</div>
              <div className="text-primary">{Number(videoProduct.price)} ج.م</div>
            </div>
          ) : (
            <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">جاري تحميل منتجات المتجر ذات الصور...</p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" onClick={chooseVideoProduct} disabled={!products.some((product) => product.image_url)}>
              <Shuffle className="ms-1 h-4 w-4" /> منتج عشوائي
            </Button>
            <Button type="button" onClick={generateVideo} disabled={!videoProduct?.image_url || creatingVideo}>
              <Video className="ms-1 h-4 w-4" /> {creatingVideo ? "جاري إنشاء الفيديو..." : "إنشاء الفيديو"}
            </Button>
          </div>
          <canvas ref={videoCanvasRef} aria-hidden="true" className="pointer-events-none absolute -left-[10000px] size-px opacity-0" />
          {videoUrl && (
            <>
              <video
                key={videoUrl}
                src={videoUrl}
                controls
                playsInline
                preload="none"
                poster={videoProduct?.image_url ?? undefined}
                className="mx-auto block max-h-[70vh] w-full max-w-sm rounded-lg border bg-black"
              />
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" onClick={downloadVideo}>
                  <Download className="ms-1 h-4 w-4" /> تنزيل الفيديو
                </Button>
                <Button type="button" variant="secondary" onClick={shareVideo}>
                  <Share2 className="ms-1 h-4 w-4" /> مشاركة يدوية
                </Button>
              </div>
              <Textarea aria-label="نص منشور الفيديو" readOnly value={videoCaption} rows={4} />
              <Button type="button" variant="ghost" className="w-full" onClick={async () => {
                try { await navigator.clipboard.writeText(videoCaption); toast.success("تم نسخ نص الفيديو"); }
                catch { toast.error("تعذر النسخ؛ يمكنك تحديد النص ونسخه يدويًا"); }
              }}>
                <Copy className="ms-1 h-4 w-4" /> نسخ نص الفيديو
              </Button>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
