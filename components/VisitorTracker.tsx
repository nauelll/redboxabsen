"use client";

import { useEffect } from "react";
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

  return null;
}
