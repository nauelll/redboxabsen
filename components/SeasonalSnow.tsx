"use client";

import { useEffect } from "react";
import type { CSSProperties } from "react";

const flakes = Array.from({ length: 76 }, (_, i) => ({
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
    <svg className="santa-flight-art" viewBox="0 0 440 190" role="img" aria-label="Santa terbang dengan kereta salju dan rusa">
      <defs>
        <linearGradient id="santa-coat" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f04443"/><stop offset="1" stopColor="#8f101d"/></linearGradient>
        <linearGradient id="sleigh-gold" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffe49a"/><stop offset="1" stopColor="#a96819"/></linearGradient>
        <linearGradient id="deer-coat" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#c99458"/><stop offset="1" stopColor="#704323"/></linearGradient>
        <filter id="santa-shadow" x="-30%" y="-40%" width="160%" height="190%"><feGaussianBlur stdDeviation="2.2"/></filter>
      </defs>
      <ellipse cx="225" cy="163" rx="180" ry="8" fill="#172033" opacity=".15" filter="url(#santa-shadow)"/>
      {/* reins and harness */}
      <path d="M112 103 C150 80 175 94 205 103 S267 103 300 76" fill="none" stroke="#d7a64e" strokeWidth="2.5"/>
      <path d="M110 112 C155 94 176 109 210 112 S267 111 302 84" fill="none" stroke="#8d5a2b" strokeWidth="1.8"/>
      {/* flying reindeer, three staggered */}
      <g stroke="#55351f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(18 30) scale(.78)">
          <path d="M25 59 Q40 42 68 49 L91 62 Q103 69 115 57 L128 49 Q140 45 145 56 L133 67 116 69 99 83 83 81 66 69 45 72Z" fill="url(#deer-coat)"/>
          <path d="M42 67 L31 91 27 106 M65 70 L58 94 62 108 M99 75 L108 96 104 109 M115 66 L130 88 128 101" fill="none" strokeWidth="5"/>
          <path d="M139 52 Q151 37 163 46 L170 57 157 65 142 62Z" fill="#a66e3c"/>
          <path d="M151 43 Q145 24 132 17 M154 43 Q161 22 174 18 M133 18 L126 8 M174 18 L182 8" fill="none" stroke="#8b6a3c" strokeWidth="4"/>
          <path d="M166 53 L174 51" stroke="#fff" strokeWidth="5"/><circle cx="160" cy="51" r="2.6" fill="#171717" stroke="none"/>
          <path d="M26 59 Q8 48 4 38" fill="none" strokeWidth="3"/>
        </g>
        <g transform="translate(125 5) scale(.86)">
          <path d="M25 59 Q40 42 68 49 L91 62 Q103 69 115 57 L128 49 Q140 45 145 56 L133 67 116 69 99 83 83 81 66 69 45 72Z" fill="url(#deer-coat)"/>
          <path d="M42 67 L31 91 27 106 M65 70 L58 94 62 108 M99 75 L108 96 104 109 M115 66 L130 88 128 101" fill="none" strokeWidth="5"/>
          <path d="M139 52 Q151 37 163 46 L170 57 157 65 142 62Z" fill="#a66e3c"/>
          <path d="M151 43 Q145 24 132 17 M154 43 Q161 22 174 18 M133 18 L126 8 M174 18 L182 8" fill="none" stroke="#8b6a3c" strokeWidth="4"/>
          <path d="M166 53 L174 51" stroke="#fff" strokeWidth="5"/><circle cx="160" cy="51" r="2.6" fill="#171717" stroke="none"/>
          <path d="M26 59 Q8 48 4 38" fill="none" strokeWidth="3"/>
        </g>
        <g transform="translate(238 20) scale(.7)">
          <path d="M25 59 Q40 42 68 49 L91 62 Q103 69 115 57 L128 49 Q140 45 145 56 L133 67 116 69 99 83 83 81 66 69 45 72Z" fill="url(#deer-coat)"/>
          <path d="M42 67 L31 91 27 106 M65 70 L58 94 62 108 M99 75 L108 96 104 109 M115 66 L130 88 128 101" fill="none" strokeWidth="5"/>
          <path d="M139 52 Q151 37 163 46 L170 57 157 65 142 62Z" fill="#a66e3c"/>
          <path d="M151 43 Q145 24 132 17 M154 43 Q161 22 174 18 M133 18 L126 8 M174 18 L182 8" fill="none" stroke="#8b6a3c" strokeWidth="4"/>
          <path d="M166 53 L174 51" stroke="#fff" strokeWidth="5"/><circle cx="160" cy="51" r="2.6" fill="#171717" stroke="none"/>
          <path d="M26 59 Q8 48 4 38" fill="none" strokeWidth="3"/>
        </g>
      </g>
      {/* sleigh */}
      <path d="M294 112 Q320 124 365 119 Q385 117 394 103 Q399 96 405 101 Q410 108 400 122 Q386 143 352 143 L302 139 Q285 135 279 125Z" fill="url(#sleigh-gold)" stroke="#74451e" strokeWidth="3"/>
      <path d="M285 125 Q330 147 389 133 Q402 130 411 118" fill="none" stroke="#f7d987" strokeWidth="5" strokeLinecap="round"/>
      <path d="M305 110 Q337 118 367 111 L378 96 Q354 90 331 95Z" fill="#b8202d" stroke="#75202a" strokeWidth="2"/>
      {/* Santa body and face */}
      <path d="M326 96 Q322 75 337 64 Q353 53 369 65 L381 91 365 107 339 107Z" fill="url(#santa-coat)" stroke="#701622" strokeWidth="2"/>
      <path d="M337 64 Q346 48 365 55 L375 67 360 76 343 74Z" fill="#f5eee0"/>
      <circle cx="357" cy="54" r="13" fill="#efbd91" stroke="#8e4e36" strokeWidth="1.5"/>
      <path d="M345 50 Q347 34 363 37 Q377 39 374 52 Q362 45 345 50Z" fill="#f5f0e8"/>
      <path d="M345 58 Q357 64 371 58 Q369 80 357 81 Q345 78 345 58Z" fill="#fff5e8"/>
      <circle cx="361" cy="53" r="2" fill="#25212a"/><path d="M357 59 Q364 62 368 58" fill="none" stroke="#9b4e3d" strokeWidth="1.5"/>
      <path d="M337 80 Q323 91 313 83" fill="none" stroke="#efbd91" strokeWidth="8" strokeLinecap="round"/>
      <path d="M376 83 Q389 89 390 99" fill="none" stroke="#efbd91" strokeWidth="8" strokeLinecap="round"/>
      <path d="M333 105 L370 105" stroke="#f7e8d3" strokeWidth="7" strokeLinecap="round"/>
      <path d="M344 103 L344 111 M364 103 L364 111" stroke="#f2ca75" strokeWidth="5"/>
      <path d="M345 40 Q344 28 359 24 Q375 25 377 39 L368 39 361 34 354 41Z" fill="#c71f2d" stroke="#75131f" strokeWidth="1.5"/>
      <circle cx="378" cy="41" r="5" fill="#fff5e8"/>
      {/* motion sparkle trails */}
      <path d="M8 129 l16 -5 M54 145 l22 -6 M190 155 l17 -5 M235 132 l13 -4" stroke="#dcecff" strokeWidth="3" strokeLinecap="round" opacity=".85"/>
      <path d="M14 16 l4 -8 4 8 8 4 -8 4 -4 8 -4 -8 -8 -4Z" fill="#fff2bd" opacity=".9"/>
      <path d="M258 15 l3 -6 3 6 6 3 -6 3 -3 6 -3 -6 -6 -3Z" fill="#fff2bd" opacity=".8"/>
    </svg>
  );
}

export default function SeasonalSnow() {
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const buttons = Array.from(document.querySelectorAll<HTMLElement>(
      'button:not(.music-mini):not(.music-icon-btn):not(.music-play-btn):not([data-magnetic="off"]):not(:disabled)'
    ));
    const onMove = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
      if (!finePointer || event.pointerType !== "mouse") return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        'button:not(.music-mini):not(.music-icon-btn):not(.music-play-btn):not([data-magnetic="off"]):not(:disabled)'
      );
      buttons.forEach((button) => { if (button !== target) button.style.transform = ""; });
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = event.clientX - (rect.left + rect.width / 2);
      const y = event.clientY - (rect.top + rect.height / 2);
      target.style.transform = `translate3d(${x * 0.13}px, ${y * 0.18}px, 0)`;
    };
    const onLeave = () => buttons.forEach((button) => { button.style.transform = ""; });
    const onDown = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--santa-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--santa-y", `${event.clientY}px`);
      document.documentElement.classList.remove("santa-pop-active");
      void document.documentElement.offsetWidth;
      document.documentElement.classList.add("santa-pop-active");
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerleave", onLeave);
      buttons.forEach((button) => { button.style.transform = ""; });
      document.documentElement.classList.remove("santa-pop-active");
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
