"use client";

import { useEffect } from "react";
import type { CSSProperties } from "react";

const flakes = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 37.7 + (i % 5) * 11.3) % 100}%`,
  size: 1.5 + ((i * 13) % 42) / 10,
  duration: 10 + ((i * 17) % 110) / 10,
  delay: -((i * 29) % 160) / 10,
  drift: -35 + ((i * 19) % 80),
  blur: i % 5 === 0 ? 1.1 : i % 3 === 0 ? 0.55 : 0,
  opacity: 0.34 + ((i * 7) % 60) / 100,
}));

function FlyingSantaSleigh() {
  return (
    <img
      className="santa-flight-art"
      src="/Santa.png"
      alt=""
      draggable={false}
    />
  );
}

export default function SeasonalSnow() {
  useEffect(() => {
    const root = document.documentElement;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const buttons = finePointer
      ? Array.from(document.querySelectorAll<HTMLElement>(
          'button:not(.music-mini):not(.music-icon-btn):not(.music-play-btn):not([data-magnetic="off"]):not(:disabled)'
        ))
      : [];
    let activeButton: HTMLElement | null = null;
    let frame = 0;
    let latestEvent: PointerEvent | null = null;

    const applyPointerMove = () => {
      frame = 0;
      const event = latestEvent;
      if (!event) return;
      root.style.setProperty("--pointer-x", `${event.clientX}px`);
      root.style.setProperty("--pointer-y", `${event.clientY}px`);
      if (!finePointer || event.pointerType !== "mouse") return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        'button:not(.music-mini):not(.music-icon-btn):not(.music-play-btn):not([data-magnetic="off"]):not(:disabled)'
      );
      if (activeButton !== target) {
        if (activeButton) activeButton.style.transform = "";
        activeButton = target && buttons.includes(target) ? target : null;
      }
      if (!activeButton) return;
      const rect = activeButton.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      activeButton.style.transform = `translate3d(${x * 0.10}px, ${y * 0.12}px, 0)`;
    };

    const onMove = (event: PointerEvent) => {
      latestEvent = event;
      if (!frame) frame = window.requestAnimationFrame(applyPointerMove);
    };
    const onLeave = () => {
      if (activeButton) activeButton.style.transform = "";
      activeButton = null;
      latestEvent = null;
    };
    const onDown = (event: PointerEvent) => {
      root.style.setProperty("--santa-x", `${event.clientX}px`);
      root.style.setProperty("--santa-y", `${event.clientY}px`);
      root.classList.remove("santa-pop-active");
      void root.offsetWidth;
      root.classList.add("santa-pop-active");
    };

    if (!reducedMotion) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerleave", onLeave);
    } else {
      document.addEventListener("pointerdown", onDown, { passive: true });
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerleave", onLeave);
      if (activeButton) activeButton.style.transform = "";
      root.classList.remove("santa-pop-active");
    };
  }, []);

  return (
    <>
      <div className="seasonal-snow" aria-hidden="true">
        {flakes.map((flake) => (
          <span className="snowflake" key={flake.id} style={{
            left: flake.left, width: `${flake.size}px`, height: `${flake.size}px`,
            opacity: flake.opacity, filter: `blur(${flake.blur}px)`,
            animationDuration: `${flake.duration}s`, animationDelay: `${flake.delay}s`,
            "--snow-drift": `${flake.drift}px`,
          } as CSSProperties} />
        ))}
      </div>
      <div className="cursor-aura" aria-hidden="true" />
      <div className="touch-santa" aria-hidden="true"><FlyingSantaSleigh /></div>
    </>
  );
}
