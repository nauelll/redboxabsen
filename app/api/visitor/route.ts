import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function getDevice(ua: string) {
  const value = ua.toLowerCase();
  const device = /ipad|tablet/.test(value) ? "Tablet" : /mobile|android|iphone/.test(value) ? "Mobile" : "Desktop";
  const browser = /edg\//.test(value) ? "Edge" : /chrome\//.test(value) ? "Chrome" : /firefox\//.test(value) ? "Firefox" : /safari\//.test(value) && !/chrome\//.test(value) ? "Safari" : "Lainnya";
  const os = /android/.test(value) ? "Android" : /iphone|ipad|ios/.test(value) ? "iOS" : /windows/.test(value) ? "Windows" : /mac os/.test(value) ? "macOS" : /linux/.test(value) ? "Linux" : "Lainnya";
  return { device, browser, os };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const visitorId = String(body.visitorId || "");
    const page = String(body.page || "/").slice(0, 500);
    const referrer = body.referrer ? String(body.referrer).slice(0, 1000) : null;
    if (!/^[0-9a-f-]{36}$/i.test(visitorId) || !page.startsWith("/") || page.startsWith("//")) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const supabase = getAdminClient();
    if (!supabase) return NextResponse.json({ error: "Visitor tracking belum dikonfigurasi di server." }, { status: 503 });

    const forwarded = request.headers.get("x-forwarded-for");
    const ip = (forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown").slice(0, 64);
    const userAgent = (request.headers.get("user-agent") || "unknown").slice(0, 1000);
    const { device, browser, os } = getDevice(userAgent);
    const { error } = await supabase.rpc("record_website_visit", {
      p_visitor_id: visitorId,
      p_page: page,
      p_ip: ip,
      p_user_agent: userAgent,
      p_device: device,
      p_browser: browser,
      p_os: os,
      p_referrer: referrer,
    });
    if (error) {
      console.error("record_website_visit failed", error.message);
      return NextResponse.json({ error: "Gagal menyimpan kunjungan." }, { status: 500 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function GET() {
  const auth = await createClient();
  const { data: { user } } = await auth.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = getAdminClient();
  if (!admin) return NextResponse.json({ error: "Server belum dikonfigurasi." }, { status: 503 });
  const { data: adminRow } = await admin.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!adminRow) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { data, error } = await admin.from("website_visitors").select("*").order("last_seen_at", { ascending: false }).limit(300);
  if (error) return NextResponse.json({ error: "Gagal mengambil data pengunjung." }, { status: 500 });
  const now = Date.now();
  const active = (data || []).filter((row: any) => now - new Date(row.last_seen_at).getTime() < 2 * 60 * 1000).length;
  return NextResponse.json({ visitors: data || [], active });
}
