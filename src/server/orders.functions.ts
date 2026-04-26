import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const CreateOrderInput = z.object({
  customer_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(5).max(30),
  address: z.string().trim().min(3).max(500),
  receipt_url: z.string().trim().min(1).max(500),
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        quantity: z.number().int().min(1).max(999),
      }),
    )
    .min(1)
    .max(100),
});

export const createOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => CreateOrderInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Server-side price lookup — never trust client-supplied prices/totals.
    const ids = data.items.map((i) => i.id);
    const { data: products, error: prodErr } = await supabase
      .from("products")
      .select("id, name, price")
      .in("id", ids);

    if (prodErr) throw new Error(prodErr.message);
    if (!products || products.length !== ids.length) {
      throw new Error("Some products no longer exist");
    }

    const priceMap = new Map(
      products.map((p) => [p.id, { name: p.name, price: Number(p.price) }]),
    );

    let total = 0;
    const itemsForOrder = data.items.map((i) => {
      const p = priceMap.get(i.id);
      if (!p) throw new Error(`Unknown product: ${i.id}`);
      const lineTotal = p.price * i.quantity;
      total += lineTotal;
      return { id: i.id, name: p.name, price: p.price, quantity: i.quantity };
    });

    if (total <= 0) throw new Error("Invalid order total");

    const { error: insErr } = await supabase.from("orders").insert({
      user_id: userId,
      customer_name: data.customer_name,
      phone: data.phone,
      address: data.address,
      total_amount: total,
      status: "pending",
      receipt_url: data.receipt_url,
      items: itemsForOrder,
    });

    if (insErr) throw new Error(insErr.message);

    return { success: true, total, items: itemsForOrder };
  });
