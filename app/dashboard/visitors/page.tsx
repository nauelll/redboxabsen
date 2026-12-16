"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, Globe2, Monitor, Smartphone, Tablet, RefreshCw, Users, Eye, Clock3 } from "lucide-react";

type Visitor = {
  visitor_id: string; first_seen_at: string; last_seen_at: string; last_page: string;
  pageviews: number; ip_address: string | null; device: string | null; browser: string | null;
  operating_system: string | null; referrer: string | null; user_agent: string | null;
};

const cardStyle: React.CSSProperties = {
  background: "#fff", border: "1px solid #e5e7eb", borderRadius: 18,
  padding: "19px 20px", boxShadow: "0 5px 18px rgba(20,25,35,.045)", minWidth: 0,
};

export default function VisitorDashboard() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/visitor", { cache: "no-store" });
      if (response.status === 401 || response.status === 403) { setError("Halaman ini hanya dapat dibuka oleh admin."); return; }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Gagal memuat data.");
      setVisitors(result.visitors || []);
      setActive(result.active || 0);
      setUpdatedAt(new Date());
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan."); }
    finally { setLoading(false); }
  }, []);

  const refreshNow = async () => {
    if (refreshing) return;
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 15000);
    return () => window.clearInterval(timer);
  }, [load]);

  const today = new Date().toLocaleDateString("sv-SE");
  const todayCount = useMemo(() => visitors.filter(v => new Date(v.first_seen_at).toLocaleDateString("sv-SE") === today).length, [visitors, today]);
  const totalViews = visitors.reduce((sum, v) => sum + (v.pageviews || 0), 0);
  const fmt = (value: string) => new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  const deviceIcon = (device: string | null) => device?.toLowerCase().includes("mobile") ? <Smartphone size={18}/> : device?.toLowerCase().includes("tablet") ? <Tablet size={18}/> : <Monitor size={18}/>;

  return (
    <main style={{minHeight:"100vh",background:"#f3f4f6",color:"#252932",fontFamily:"inherit"}}>
      <header style={{background:"linear-gradient(110deg,#24272d,#30343c)",color:"#fff",padding:"20px clamp(18px,4vw,42px)",boxShadow:"0 5px 18px #11182720"}}>
        <div style={{maxWidth:1240,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:58,height:58,borderRadius:16,background:"#fff",display:"grid",placeItems:"center",overflow:"hidden"}}>
              <img src="/redbox-logo.png" alt="REDBOX" style={{width:48,height:48,objectFit:"contain"}} onError={e=>{(e.currentTarget as HTMLImageElement).style.display="none";}}/>
            </div>
            <div><div style={{fontWeight:850,fontSize:23,letterSpacing:"-.7px"}}>REDBOX OFFICIAL</div><div style={{fontSize:12,color:"#c7cbd2",letterSpacing:1.2}}>LIVE ABSEN · ANALYTICS</div></div>
          </div>
          <Link href="/dashboard" style={{display:"inline-flex",alignItems:"center",gap:9,color:"#fff",textDecoration:"none",border:"1px solid #59606b",background:"#ffffff0b",borderRadius:14,padding:"12px 17px",fontWeight:650,fontSize:14}}><ArrowLeft size={17}/> Kembali ke Dashboard</Link>
        </div>
      </header>

      <div style={{maxWidth:1240,margin:"0 auto",padding:"27px clamp(16px,3vw,32px) 44px"}}>
        <div style={{fontSize:13,color:"#7b818b",marginBottom:9}}>REDBOX <span style={{padding:"0 7px"}}>/</span> Operasional <span style={{padding:"0 7px"}}>·</span> Monitoring Website</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",gap:14,flexWrap:"wrap",marginBottom:22}}>
          <div><h1 style={{fontSize:"clamp(29px,4vw,38px)",lineHeight:1.1,fontWeight:850,letterSpacing:"-1.2px",margin:"0 0 7px"}}>Pengunjung Website</h1><p style={{margin:0,color:"#737984",fontSize:14}}>Pantau aktivitas pengunjung, termasuk pengunjung yang tidak login.</p></div>
          <button onClick={refreshNow} disabled={refreshing} aria-live="polite" style={{display:"inline-flex",alignItems:"center",gap:9,border:0,borderRadius:12,padding:"12px 17px",background:refreshing?"#8f2634":"#c52236",color:"#fff",fontWeight:750,cursor:refreshing?"wait":"pointer",opacity:refreshing?.8:1,boxShadow:"0 5px 12px #c522362b"}}><RefreshCw size={16} style={{animation:refreshing?"spin 1s linear infinite":"none"}}/>{refreshing?"Memperbarui...":"Perbarui Data"}</button>
        </div>

        {error && <div style={{padding:14,background:"#fff0f1",color:"#a51d2b",border:"1px solid #ffd5da",borderRadius:13,marginBottom:18}}>{error}</div>}

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:14,marginBottom:22}}>
          {[
            {label:"Sedang Online",value:active,icon:<Activity size={20}/>,tone:"#16845b",bg:"#e5f5ed",note:"Aktif dalam 2 menit terakhir"},
            {label:"Pengunjung Hari Ini",value:todayCount,icon:<Users size={20}/>,tone:"#c52236",bg:"#fdecef",note:"Pengunjung unik tercatat"},
            {label:"Total Pengunjung",value:visitors.length,icon:<Globe2 size={20}/>,tone:"#2862b8",bg:"#e9f1ff",note:"ID browser tersimpan"},
            {label:"Halaman Dibuka",value:totalViews,icon:<Eye size={20}/>,tone:"#94621a",bg:"#fff4dd",note:"Akumulasi halaman tercatat"},
          ].map(item=><section key={item.label} style={cardStyle}>
            <div style={{display:"flex",alignItems:"center",gap:11,color:"#555c67",fontWeight:650,fontSize:14}}><span style={{width:42,height:42,borderRadius:13,display:"grid",placeItems:"center",background:item.bg,color:item.tone}}>{item.icon}</span>{item.label}</div>
            <div style={{fontSize:36,fontWeight:850,letterSpacing:"-1px",marginTop:15,color:"#252932",fontVariantNumeric:"tabular-nums"}}>{loading?"—":item.value.toLocaleString("id-ID")}</div>
            <div style={{fontSize:12,color:"#858b95",marginTop:4}}>{item.note}</div>
          </section>)}
        </div>

        <section style={{background:"linear-gradient(115deg,#20232a 0%,#28252c 65%,#401d29 100%)",borderRadius:20,padding:"clamp(20px,4vw,32px)",color:"#fff",marginBottom:22,boxShadow:"0 10px 28px #17192320",position:"relative",overflow:"hidden"}}>
          <div style={{position:"relative",display:"flex",justifyContent:"space-between",alignItems:"center",gap:18,flexWrap:"wrap"}}>
            <div><div style={{fontSize:12,color:"#e7a0ae",fontWeight:800,letterSpacing:2,marginBottom:9}}>REDBOX OFFICIAL</div><div style={{fontSize:"clamp(20px,3vw,27px)",fontWeight:800}}>Website Visitor Analytics</div><p style={{color:"#c4c4cb",fontSize:13,margin:"7px 0 0"}}>Pemantauan otomatis diperbarui setiap 15 detik.</p></div>
            <div style={{border:"1px solid #ffffff30",borderRadius:14,padding:"13px 17px",background:"#ffffff12",minWidth:170}}><div style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:"#d8d8df"}}><span style={{width:8,height:8,borderRadius:20,background:"#4ade80",boxShadow:"0 0 0 4px #4ade8020"}}/> STATUS SISTEM</div><div style={{fontSize:19,fontWeight:800,marginTop:7}}>LIVE MONITORING</div><div style={{fontSize:11,color:"#b9bac3",marginTop:3}}>{updatedAt ? "Update " + updatedAt.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"}) : "Menunggu data..."}</div></div>
          </div>
        </section>

        <section style={{...cardStyle,padding:0,overflow:"hidden"}}>
          <div style={{padding:"20px 21px 15px",borderBottom:"1px solid #eceef1",display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
            <div><h2 style={{fontSize:18,fontWeight:800,margin:0}}>Aktivitas Pengunjung</h2><p style={{fontSize:12,color:"#858b95",margin:"5px 0 0"}}>Riwayat perangkat dan halaman yang terakhir dibuka.</p></div>
            <span style={{fontSize:11,fontWeight:750,color:"#16845b",background:"#e8f7ef",borderRadius:30,padding:"7px 11px"}}>● PEMBARUAN OTOMATIS</span>
          </div>
          {loading ? <div style={{padding:28,color:"#737984"}}>Memuat data pengunjung...</div> : visitors.length===0 ? <div style={{padding:34,textAlign:"center",color:"#858b95"}}><Globe2 size={30} style={{margin:"0 auto 10px",opacity:.55}}/><div style={{fontWeight:700,color:"#555c67"}}>Belum ada kunjungan tercatat</div><p style={{fontSize:12}}>Pastikan migrasi database dan konfigurasi server sudah dilakukan.</p></div> :
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:850}}>
              <thead><tr>{["Pengunjung / IP","Perangkat","Halaman Terakhir","Dilihat","Terakhir Aktif","Pertama Datang","Sumber"].map(x=><th key={x} style={{textAlign:"left",padding:"13px 14px",background:"#fafafb",borderBottom:"1px solid #eceef1",color:"#777e89",fontSize:11,whiteSpace:"nowrap"}}>{x}</th>)}</tr></thead>
              <tbody>{visitors.map(v=><tr key={v.visitor_id}>
                <td style={{padding:"14px",borderBottom:"1px solid #f0f1f3",whiteSpace:"nowrap"}}><div style={{fontWeight:750,color:"#343943"}}>{v.ip_address||"IP tidak tersedia"}</div><div style={{fontSize:10,color:"#9298a1",marginTop:4}}>ID {v.visitor_id.slice(0,8)}…</div></td>
                <td style={{padding:"14px",borderBottom:"1px solid #f0f1f3",whiteSpace:"nowrap"}}><div style={{display:"flex",alignItems:"center",gap:7,color:"#454b55"}}>{deviceIcon(v.device)}<span>{v.device||"Tidak diketahui"}</span></div><div style={{fontSize:10,color:"#9298a1",marginTop:4}}>{v.browser||"Browser tidak diketahui"} · {v.operating_system||"OS tidak diketahui"}</div></td>
                <td style={{padding:"14px",borderBottom:"1px solid #f0f1f3",maxWidth:190,overflowWrap:"anywhere",color:"#454b55"}}>{v.last_page||"—"}</td>
                <td style={{padding:"14px",borderBottom:"1px solid #f0f1f3",fontWeight:750}}>{v.pageviews||0}</td>
                <td style={{padding:"14px",borderBottom:"1px solid #f0f1f3",whiteSpace:"nowrap"}}><div style={{display:"flex",alignItems:"center",gap:6,color:"#454b55"}}><Clock3 size={14}/>{fmt(v.last_seen_at)}</div><div style={{fontSize:10,color:new Date(v.last_seen_at).getTime()>Date.now()-120000?"#16845b":"#9298a1",marginTop:4}}>{new Date(v.last_seen_at).getTime()>Date.now()-120000?"● Online":"○ Tidak aktif"}</div></td>
                <td style={{padding:"14px",borderBottom:"1px solid #f0f1f3",whiteSpace:"nowrap",color:"#666d77"}}>{fmt(v.first_seen_at)}</td>
                <td style={{padding:"14px",borderBottom:"1px solid #f0f1f3",maxWidth:160,overflowWrap:"anywhere",color:"#666d77"}}>{v.referrer||"Langsung"}</td>
              </tr>)}</tbody>
            </table>
          </div>}
        </section>
        <p style={{fontSize:11,color:"#858b95",lineHeight:1.6,margin:"14px 3px 0"}}>Privasi: pengunjung dicatat menggunakan ID acak sesi browser. IP dan informasi perangkat hanya ditampilkan di halaman admin. Lokasi geografis belum tersedia; IP tidak menunjukkan alamat rumah atau lokasi jalan secara akurat.</p>
      </div>
    </main>
  );
}
