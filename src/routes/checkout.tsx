import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { Phone, Upload, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const VODAFONE_CASH = "01070873294";
const WHATSAPP_NUMBER = "201278110854";

export const Route = createFileRoute("/checkout")({
  beforeLoad: ({ location }) => {
    if (typeof window !== "undefined") {
      // client-only check; auth handled in component
    }
  },
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, total, clear } = useCart();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [paid, setPaid] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && !user) {
    if (typeof window !== "undefined") {
      navigate({ to: "/auth", search: { redirect: "/checkout" } });
    }
    return null;
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-10 text-center">
        <p className="text-muted-foreground">السلة فارغة</p>
        <Button onClick={() => navigate({ to: "/" })} className="mt-4">العودة للتسوق</Button>
      </div>
    );
  }

  const vodafoneTel = `tel:*9*7*${VODAFONE_CASH}*${total.toFixed(2)}#`;

  const buildWhatsAppMessage = () => {
    const itemsList = items.map((i) => `• ${i.name} × ${i.quantity} = ${(i.price * i.quantity).toFixed(2)} ج.م`).join("\n");
    return `السلام عليكم بشمهندس عمرو 🌟
معاك الزبون: ${name}
دا طلب جديد من سوبر ماركت خير زمان وقمت بالدفع عبر فودافون كاش بالفعل.

📋 *تفاصيل الطلب:*
👤 الاسم: ${name}
📞 الهاتف: ${phone}
📍 العنوان: ${address}

🛒 *المنتجات:*
${itemsList}

💰 *الإجمالي: ${total.toFixed(2)} ج.م*
✅ تم الدفع عبر فودافون كاش وتم رفع إيصال الدفع.

من فضلك ابعتلي *الموقع (Location)* على نفس المحادثة لتأكيد الطلب وبدء التوصيل في أسرع وقت. شكراً لحضرتك 🙏`;
  };

  const handlePaid = () => {
    window.location.href = vodafoneTel;
    setPaid(true);
    toast.info("بعد إتمام الدفع، ارفع صورة الإيصال");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) return toast.error("املأ جميع البيانات");
    if (!paid) return toast.error("يجب الدفع أولاً عبر فودافون كاش");
    if (!receiptFile) return toast.error("يجب رفع صورة إيصال الدفع لإتمام الطلب");
    if (!user) return toast.error("يجب تسجيل الدخول");

    setSubmitting(true);
    try {
      // Upload receipt
      const ext = receiptFile.name.split(".").pop() || "jpg";
      const filename = `${user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("receipts").upload(filename, receiptFile);
      if (upErr) throw upErr;
      const { data: urlData } = supabase.storage.from("receipts").getPublicUrl(filename);
      const receipt_url = urlData.publicUrl;

      // Save order
      const { error: dbErr } = await supabase.from("orders").insert({
        user_id: user.id,
        customer_name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        total_amount: total,
        status: "pending",
        receipt_url,
        items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })),
      });
      if (dbErr) throw dbErr;

      // Open WhatsApp
      const msg = encodeURIComponent(buildWhatsAppMessage());
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;

      clear();
      toast.success("تم إرسال الطلب! سيتم تحويلك للواتساب");
      window.open(waUrl, "_blank");
      setTimeout(() => navigate({ to: "/" }), 1500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "حدث خطأ";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold text-foreground">إتمام الطلب</h1>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="mb-3 font-bold">بيانات التوصيل</h3>
            <div className="space-y-3">
              <div>
                <Label>الاسم بالكامل *</Label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label>رقم الهاتف *</Label>
                <Input required value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
              </div>
              <div>
                <Label>العنوان بالتفصيل *</Label>
                <Textarea required value={address} onChange={(e) => setAddress(e.target.value)} rows={2} />
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-1 font-bold">الدفع عبر فودافون كاش</h3>
            <p className="mb-3 text-xs text-muted-foreground">
              رقم فودافون كاش: <span dir="ltr" className="font-bold">{VODAFONE_CASH}</span>
            </p>
            <Button type="button" onClick={handlePaid} variant={paid ? "outline" : "default"} className="w-full gap-2">
              <Phone className="h-4 w-4" />
              {paid ? "✓ تم فتح الدفع - ادفع المبلغ" : `ادفع ${total.toFixed(2)} ج.م الآن`}
            </Button>
          </Card>

          <Card className={`p-5 ${!paid ? "opacity-60" : ""}`}>
            <h3 className="mb-1 font-bold">رفع إيصال الدفع *</h3>
            <p className="mb-3 text-xs text-destructive font-semibold">
              ⚠️ إجباري: يجب الدفع أولاً ثم رفع صورة الإيصال لإتمام الطلب
            </p>
            <label
              className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/40 p-6 ${paid ? "cursor-pointer hover:bg-muted" : "cursor-not-allowed"}`}
            >
              {receiptFile ? (
                <>
                  <Check className="h-8 w-8 text-success" />
                  <span className="mt-2 text-sm font-medium text-foreground">{receiptFile.name}</span>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <span className="mt-2 text-sm text-muted-foreground">اضغط لاختيار صورة الإيصال</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                disabled={!paid}
                className="hidden"
                onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </Card>
        </div>

        <Card className="h-fit p-5">
          <h3 className="mb-3 font-bold">ملخص الطلب</h3>
          <div className="space-y-1.5 text-sm">
            {items.map((i) => (
              <div key={i.id} className="flex justify-between text-muted-foreground">
                <span className="line-clamp-1">{i.name} × {i.quantity}</span>
                <span>{(i.price * i.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between border-t border-border pt-3 text-lg font-bold">
            <span>الإجمالي</span>
            <span className="text-primary">{total.toFixed(2)} ج.م</span>
          </div>
          <Button
            type="submit"
            size="lg"
            className="mt-4 w-full"
            disabled={submitting || !paid || !receiptFile}
          >
            {submitting ? "جاري الإرسال..." : "تأكيد الطلب وإرسال على واتساب"}
          </Button>
        </Card>
      </form>
    </div>
  );
}
