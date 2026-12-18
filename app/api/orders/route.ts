import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { UPC_PACKAGES, PackageId } from "@/lib/packages";
import { getSupabaseServerClient } from "@/lib/supabaseServer";

const OrderSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(40),
  email: z.string().trim().email().max(160),
  brandName: z.string().trim().min(1).max(140),
  amazonLink: z.string().trim().min(4).max(500),
  packageId: z.enum(["starter", "growth", "enterprise"]),
  confirmed: z.literal(true),
});

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 8;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const current = rateBuckets.get(ip);
  if (!current || now > current.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_LIMIT_MAX) return false;
  current.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many order requests. Please wait a minute and retry." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = OrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please verify all required fields and confirmation checkbox." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const pkg = UPC_PACKAGES[data.packageId as PackageId];
  const productPrice = pkg.priceUsd;
  const taxAmount = pkg.taxUsd;
  const totalAmount = productPrice + taxAmount;
  const orderNumber = `BG-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  const record = {
    order_number: orderNumber,
    full_name: data.fullName,
    phone: data.phone,
    email: data.email,
    brand_name: data.brandName,
    amazon_link: data.amazonLink,
    package_id: pkg.id,
    package_name: pkg.name,
    product_price: productPrice,
    tax_amount: taxAmount,
    total_amount: totalAmount,
    order_status: "Pending",
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: inserted, error } = await supabase
      .from("orders")
      .insert(record)
      .select()
      .single();

    if (error) {
      console.error("Supabase order insert failed", {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
      return NextResponse.json(
        { order: record, persisted: "memory_fallback" },
        { status: 201 }
      );
    }
    return NextResponse.json({ order: inserted, persisted: "supabase" }, { status: 201 });
  }

  return NextResponse.json({ order: record, persisted: "memory_fallback" }, { status: 201 });
}
