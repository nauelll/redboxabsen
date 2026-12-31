"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, Laptop, Monitor, RefreshCw, Search, Smartphone, Tablet, ShieldAlert } from "lucide-react";

type DeviceSession = {
  session_id: string;
  user_id: string;
  email: string | null;
  created_at: string;
  updated_at: string;
  ip_address: string | null;
  user_agent: string | null;
  not_after: string | null;
};

function describeDevice(ua: string | null) {
  const value = ua || "";
  const browser = /Edg\//.test(value) ? "Microsoft Edge"
    : /Firefox\//.test(value) ? "Firefox"
    : /Chrome\//.test(value) ? "Google Chrome"
    : /Safari\//.test(value) ? "Safari"
    : "Browser tidak dikenali";
  const os = /Android/i.test(value) ? "Android"
    : /iPhone|iPad|iPod/i.test(value) ? "iOS"
    : /Windows/i.test(value) ? "Windows"
    : /Mac OS X/i.test(value) ? "macOS"
    : /Linux/i.test(value) ? "Linux"
    : "Sistem tidak dikenali";
  const kind = /iPad|Tablet/i.test(value) ? "tablet"
    : /Mobile|Android|iPhone/i.test(value) ? "phone"
    : "computer";
  return { browser, os, kind };
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function DeviceMonitoringPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [rows, setRows] = useState<DeviceSession[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (manual = false) => {
    manual ? setRefreshing(true) : setLoading(true);
    setError("");
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      router.replace("/login");
      return;
    }
    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", authData.user.id)
      .maybeSingle();
    if (adminError || !admin) {
      setError("Halaman ini hanya dapat dibuka oleh admin REDBOX.");
      setRows([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    const { data, error: rpcError } = await supabase.rpc("admin_device_sessions");
    if (rpcError) {
      setError(rpcError.message || "Gagal mengambil data sesi perangkat.");
      setRows([]);
    } else {
      setRows((data || []) as DeviceSession[]);
    }
    setLoading(false);
    setRefreshing(false);
  }, [router, supabase]);

  useEffect(() => { void load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => {
      const d = describeDevice(row.user_agent);
      return [row.email, row.ip_address, row.user_agent, d.browser, d.os]
        .some((v) => (v || "").toLowerCase().includes(q));
    });
  }, [rows, query]);

  const activeCount = rows.filter((r) => !r.not_after || new Date(r.not_after).getTime() > Date.now()).length;

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg, #f6f7f9)", color: "var(--text, #171717)", padding: "28px 18px" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "inherit", textDecoration: "none", marginBottom: 24, opacity: .75 }}>
          <ArrowLeft size={17} /> Kembali ke Dashboard
        </Link>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 2, color: "#dc2626", marginBottom: 8 }}>REDBOX SECURITY</div>
            <h1 style={{ fontSize: "clamp(26px, 4vw, 36px)", lineHeight: 1.1, margin: 0 }}>Device Monitoring</h1>
            <p style={{ margin: "9px 0 0", opacity: .65 }}>Pantau sesi akun yang masuk melalui Supabase Auth.</p>
          </div>
          <button onClick={() => void load(true)} disabled={loading || refreshing} style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid #ddd", borderRadius: 12, background: "#fff", color: "#222", padding: "11px 15px", fontWeight: 700, cursor: "pointer" }}>
            <RefreshCw size={16} className={refreshing ? "spin-icon" : ""} /> Refresh
          </button>
        </header>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 18 }}>
          <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 16, padding: 18 }}>
            <div style={{ opacity: .6, fontSize: 12 }}>Total sesi tercatat</div>
            <strong style={{ display: "block", fontSize: 30, marginTop: 5 }}>{rows.length}</strong>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 16, padding: 18 }}>
            <div style={{ opacity: .6, fontSize: 12 }}>Sesi belum kedaluwarsa</div>
            <strong style={{ display: "block", fontSize: 30, marginTop: 5 }}>{activeCount}</strong>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 16, padding: 18 }}>
            <div style={{ opacity: .6, fontSize: 12 }}>Akun berbeda</div>
            <strong style={{ display: "block", fontSize: 30, marginTop: 5 }}>{new Set(rows.map((r) => r.user_id)).size}</strong>
          </div>
        </section>

        {error && <div role="alert" style={{ background: "#fff1f2", color: "#9f1239", border: "1px solid #fecdd3", padding: 14, borderRadius: 12, marginBottom: 16, display: "flex", gap: 9, alignItems: "center" }}><ShieldAlert size={18} />{error}</div>}

        <section style={{ background: "#fff", border: "1px solid #e8e8e8", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ padding: 16, borderBottom: "1px solid #eee", display: "flex", alignItems: "center", gap: 10 }}>
            <Search size={17} opacity={0.55} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari email, IP, browser, atau sistem operasi..." style={{ border: 0, outline: 0, width: "100%", fontSize: 14, background: "transparent", color: "inherit" }} />
          </div>
          {loading ? <p style={{ padding: 24, opacity: .6 }}>Memuat sesi perangkat…</p> : filtered.length === 0 ? <p style={{ padding: 24, opacity: .6 }}>Belum ada sesi yang cocok.</p> : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760, fontSize: 13 }}>
                <thead><tr style={{ textAlign: "left", background: "#fafafa" }}>
                  {["Akun / Perangkat", "IP Address", "Login dibuat", "Aktivitas terakhir", "Status sesi"].map((h) => <th key={h} style={{ padding: "13px 15px", color: "#666", fontSize: 11, letterSpacing: .5 }}>{h}</th>)}
                </tr></thead>
                <tbody>{filtered.map((row) => {
                  const device = describeDevice(row.user_agent);
                  const DeviceIcon = device.kind === "phone" ? Smartphone : device.kind === "tablet" ? Tablet : device.kind === "computer" ? Laptop : Monitor;
                  const active = !row.not_after || new Date(row.not_after).getTime() > Date.now();
                  return <tr key={row.session_id} style={{ borderTop: "1px solid #eee" }}>
                    <td style={{ padding: 15 }}>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <span style={{ width: 38, height: 38, display: "grid", placeItems: "center", borderRadius: 11, background: "#f3f4f6" }}><DeviceIcon size={19} /></span>
                        <span><strong style={{ display: "block" }}>{row.email || "Email tidak tersedia"}</strong><small style={{ color: "#777" }}>{device.os} · {device.browser}</small></span>
                      </div>
                    </td>
                    <td style={{ padding: 15, fontFamily: "monospace" }}>{row.ip_address || "Tidak tersedia"}</td>
                    <td style={{ padding: 15, whiteSpace: "nowrap" }}>{formatDate(row.created_at)}</td>
                    <td style={{ padding: 15, whiteSpace: "nowrap" }}>{formatDate(row.updated_at)}</td>
                    <td style={{ padding: 15 }}><span style={{ display: "inline-block", borderRadius: 30, padding: "5px 9px", fontSize: 11, fontWeight: 700, color: active ? "#166534" : "#92400e", background: active ? "#dcfce7" : "#fef3c7" }}>{active ? "Belum kedaluwarsa" : "Kedaluwarsa"}</span></td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          )}
          <div style={{ padding: 13, borderTop: "1px solid #eee", color: "#888", fontSize: 11 }}>Maksimal 500 sesi terbaru. Informasi perangkat berasal dari user-agent browser dan dapat tidak lengkap atau dipalsukan.</div>
        </section>
      </div>
    </main>
  );
}
