import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const CreateOrderInput = z.object({
  access_token: z.string().min(10).optional().nullable(),
  customer_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(5).max(30),
  address: z.string().trim().min(3).max(500),
  receipt_url: z.string().trim().min(1).max(500),
  items: z.array(z.object({
    id: z.string().uuid(),
    quantity: z.number().int().min(1).max(999),
  })).min(1).max(100),
});

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => CreateOrderInput.parse(input))
  .handler(async ({ data }) => {
    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
      throw new Error("Server is missing required configuration");
    }

    const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });

    let userId: string | null = null;
    if (data.access_token) {
      const { data: claimsData, error } = await supabase.auth.getClaims(data.access_token);
      if (error || !claimsData?.claims?.sub) throw new Error("Unauthorized");
      userId = claimsData.claims.sub;
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ids = [...new Set(data.items.map((item) => item.id))];
    const { data: products, error: productError } = await supabaseAdmin
      .from("products")
      .select("id, name, price")
      .in("id", ids);

    if (productError) throw new Error("Unable to verify current product prices");
    if (!products || products.length !== ids.length) throw new Error("Some products no longer exist");

    const productMap = new Map(products.map((product) => [product.id, {
      name: product.name,
      price: Number(product.price),
    }]));
    let total = 0;
    const orderItems = data.items.map((item) => {
      const product = productMap.get(item.id);
      if (!product) throw new Error("Unknown product");
      total += product.price * item.quantity;
      return { id: item.id, name: product.name, price: product.price, quantity: item.quantity };
    });
    if (total <= 0) throw new Error("Invalid order total");

    const { error: insertError } = await supabaseAdmin.from("orders").insert({
      user_id: userId,
      customer_name: data.customer_name,
      phone: data.phone,
      address: data.address,
      total_amount: total,
      status: "pending",
      receipt_url: data.receipt_url,
      items: orderItems,
    });
    if (insertError) throw new Error("Unable to save the order");

    return { success: true, total };
  });