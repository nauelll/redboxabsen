"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const VISITOR_KEY = "redbox_visitor_session";

function getVisitorId() {
  let id = sessionStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export default function VisitorTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem("redbox-visitor-notice-dismissed")) setNotice(true);
    } catch {}
  }, []);

  useEffect(() => {
    if (!pathname) return;
    const visitorId = getVisitorId();
    const page = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");
    const sendHeartbeat = () => fetch("/api/visitor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId, page, referrer: document.referrer || null }),
      keepalive: true,
    }).catch(() => {});
    sendHeartbeat();
    const heartbeat = window.setInterval(sendHeartbeat, 45000);
    return () => window.clearInterval(heartbeat);
  }, [pathname, searchParams]);

  function dismiss() {
    try { localStorage.setItem("redbox-visitor-notice-dismissed", "1"); } catch {}
    setNotice(false);
  }

  if (!notice) return null;
  return (
    <aside style={{position:"fixed",zIndex:9999,bottom:12,left:12,right:12,maxWidth:720,margin:"0 auto",background:"#202124",color:"#fff",padding:"12px 16px",borderRadius:12,boxShadow:"0 4px 24px #0003",fontSize:12,display:"flex",alignItems:"center",gap:12}}>
      <span style={{flex:1}}>Situs ini mencatat data kunjungan seperti halaman, perangkat, browser, dan alamat IP untuk keamanan serta statistik website.</span>
      <button onClick={dismiss} aria-label="Tutup pemberitahuan" style={{background:"#fff",color:"#202124",border:0,borderRadius:8,padding:"7px 12px",fontWeight:700}}>Mengerti</button>
    </aside>
  );
}
