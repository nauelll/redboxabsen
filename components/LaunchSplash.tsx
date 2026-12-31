"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type LaunchSplashProps = {
  subtitle?: string;
  durationMs?: number;
};

const SPLASH_KEY = "redbox_splash_seen";

export default function LaunchSplash({
  subtitle = "Menyiapkan pengalaman REDBOX",
  durationMs = 4000,
}: LaunchSplashProps) {
  const [visible, setVisible] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SPLASH_KEY) === "1") return;
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {}

    setVisible(true);
    const phaseTimer = window.setTimeout(() => setPhase(1), Math.max(450, durationMs * 0.38));
    const finishTimer = window.setTimeout(() => setVisible(false), durationMs);
    return () => {
      window.clearTimeout(phaseTimer);
      window.clearTimeout(finishTimer);
    };
  }, [durationMs]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="launch-splash launch-splash-premium"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] } }}
          aria-hidden="true"
        >
          <div className="launch-backdrop" />
          <div className="launch-grid-overlay" />
          <motion.div
            className="launch-glow launch-glow-one"
            animate={{ x: [0, 24, 0], y: [0, -18, 0], scale: [1, 1.12, 1] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="launch-glow launch-glow-two"
            animate={{ x: [0, -20, 0], y: [0, 16, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            className="launch-core launch-core-premium"
            initial={{ opacity: 0, y: 18, scale: 0.94, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="launch-emblem-wrap launch-emblem-premium">
              <motion.div
                className="launch-orbit launch-orbit-outer"
                animate={{ rotate: 360 }}
                transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="launch-orbit launch-orbit-inner"
                animate={{ rotate: -360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="launch-ring"
                animate={{ scale: [1, 1.22, 1], opacity: [0.55, 0.08, 0.55] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              />
              {imgError ? (
                <div className="launch-logo-fallback">RB</div>
              ) : (
                <img
                  src="/redbox-logo.png"
                  alt="REDBOX"
                  className="launch-logo launch-logo-premium"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                />
              )}
            </div>

            <div className="launch-title launch-title-premium">
              <strong>REDBOX<span>®</span></strong>
              <span>LIVE ATTENDANCE</span>
            </div>

            <div className="launch-equalizer" aria-hidden="true">
              {Array.from({ length: 23 }, (_, i) => (
                <i key={i} style={{ animationDelay: `${i * -0.075}s`, animationDuration: `${0.62 + (i % 5) * 0.12}s` }} />
              ))}
            </div>

            <div className="launch-progress-wrap">
              <div className="launch-progress-meta">
                <span>{phase === 0 ? "INITIALIZING SYSTEM" : "ALMOST READY"}</span>
                <span>{phase === 0 ? "01" : "02"} <i>/ 02</i></span>
              </div>
              <div className="launch-bar-track launch-bar-premium">
                <motion.div
                  className="launch-bar-fill"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: durationMs / 1000, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
            <p className="launch-sub launch-sub-premium">{subtitle}</p>
          </motion.div>

          <div className="launch-footer launch-footer-premium">
            <span><i /> SECURE WORKSPACE</span>
            <span>POWERED BY NAUELL TECH · {new Date().getFullYear()}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
