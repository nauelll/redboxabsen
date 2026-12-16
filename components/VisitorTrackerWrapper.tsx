"use client";

import { Suspense } from "react";
import VisitorTracker from "@/components/VisitorTracker";

export default function VisitorTrackerWrapper() {
  return <Suspense fallback={null}><VisitorTracker /></Suspense>;
}
