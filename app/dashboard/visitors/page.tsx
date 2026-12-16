"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Visitor = {
  visitor_id: string; first_seen_at: string; last_seen_at: string; last_page: string;
  pageviews: number; ip_address: string | null; device: string | null; browser: string | null;
  operating_system: string | null; referrer: string | null; user_agent: string | null;
};

export default function VisitorDashboard() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/visitor", { cache: "no-store" });
      if (response.status === 401 || response.status === 403) { setError("Halaman ini hanya dapat dibuka oleh admin."); return; }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Gagal memuat data.");
      setVisitors(result.visitors || []);
      setActive(result.active || 0);
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, [load]);

  const today = new Date().toLocaleDateString("sv-SE");
  const todayCount = visitors.filter(v => new Date(v.first_seen_at).toLocaleDateString("sv-SE") === today).length;
  const totalViews = visitors.reduce((sum, v) => sum + (v.pageviews || 0), 0);
  const fmt = (value: string) => new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

  return (
    <main style={{minHeight:"100vh",background:"#f5f6f8",padding:"24px 16px",color:"#202124"}}>
      <div style={{maxWidth:1180,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap",marginBottom:24}}>
          <div><Link href="/dashboard" style={{color:"#c62836",textDecoration:"none",fontSize:13}}>← Kembali ke Dashboard</Link><h1 style={{fontSize:28,fontWeight:800,margin:"10px 0 4px"}}>Monitoring Pengunjung</h1><p style={{color:"#68707d",fontSize:13,margin:0}}>Semua pengunjung website, termasuk yang tidak login.</p></div>
          <button onClick={load} style={{border:0,borderRadius:10,padding:"11px 16px",background:"#c62836",color:"#fff",fontWeight:700}}>↻ Perbarui</button>
        </div>
        {error && <div style={{padding:14,background:"#fff0f0",color:"#a21d2a",borderRadius:10,marginBottom:16}}>{error}</div>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12,marginBottom:22}}>
          {[["Sedang online",active],["Pengunjung hari ini",todayCount],["Pengunjung tersimpan",visitors.length],["Total halaman dibuka",totalViews]].map(([label,value])=><section key={label} style={{background:"#fff",borderRadius:14,padding:18,boxShadow:"0 2px 12px #1018280a"}}><div style={{fontSize:12,color:"#737b87"}}>{label}</div><div style={{fontSize:30,fontWeight:800,marginTop:7}}>{loading?"—":value}</div></section>)}
        </div>
        <section style={{background:"#fff",borderRadius:14,padding:16,boxShadow:"0 2px 12px #1018280a",overflowX:"auto"}}>
          <div style={{fontWeight:800,fontSize:17,marginBottom:4}}>Aktivitas pengunjung</div><p style={{fontSize:12,color:"#737b87",marginTop:0}}>Diperbarui otomatis setiap 15 detik. Status online berarti aktivitas tercatat dalam 2 menit terakhir.</p>
          {loading ? <p>Memuat data...</p> : visitors.length === 0 ? <p style={{color:"#737b87"}}>Belum ada kunjungan tercatat. Pastikan migrasi database dan konfigurasi server sudah dilakukan.</p> :
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:850}}>
            <thead><tr>{["Terakhir aktif","IP","Perangkat","Browser / OS","Halaman terakhir","Dilihat","Pertama datang","Sumber"].map(x=><th key={x} style={{textAlign:"left",padding:"11px 9px",borderBottom:"1px solid #e8eaed",color:"#737b87",whiteSpace:"nowrap"}}>{x}</th>)}</tr></thead>
            <tbody>{visitors.map(v=><tr key={v.visitor_id}><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3",whiteSpace:"nowrap"}}>{fmt(v.last_seen_at)}</td><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3"}}>{v.ip_address || "—"}</td><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3"}}>{v.device || "—"}</td><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3"}}>{v.browser || "—"} / {v.operating_system || "—"}</td><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3",maxWidth:180,overflowWrap:"anywhere"}}>{v.last_page}</td><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3"}}>{v.pageviews}</td><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3",whiteSpace:"nowrap"}}>{fmt(v.first_seen_at)}</td><td style={{padding:"12px 9px",borderBottom:"1px solid #f0f1f3",maxWidth:180,overflowWrap:"anywhere"}}>{v.referrer || "Langsung"}</td></tr>)}</tbody>
          </table>}
        </section>
        <p style={{fontSize:11,color:"#7b818b",marginTop:14}}>Catatan: identitas pengunjung menggunakan ID acak sesi browser, bukan identitas pribadi. Lokasi geografis belum ditambahkan; alamat IP tidak menunjukkan lokasi jalan/alamat rumah secara akurat.</p>
      </div>
    </main>
  );
}
