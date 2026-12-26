"use client";

import type { CSSProperties } from "react";

const flakes = Array.from({ length: 54 }, (_, i) => i);
const bursts = [
  { left: "14%", top: "24%", delay: "-1.2s", color: "gold" },
  { left: "82%", top: "20%", delay: "-3.8s", color: "red" },
  { left: "53%", top: "37%", delay: "-2.4s", color: "blue" },
  { left: "29%", top: "53%", delay: "-4.6s", color: "pink" },
  { left: "91%", top: "49%", delay: "-0.4s", color: "gold" },
  { left: "67%", top: "65%", delay: "-5.5s", color: "red" },
];

export default function SeasonalSnow() {
  return (
    <>
      <div className="seasonal-snow" aria-hidden="true">
        {flakes.map((flake) => (
          <span className="snowflake" key={flake}>❄</span>
        ))}
      </div>
      <div className="seasonal-fireworks" aria-hidden="true">
        {bursts.map((burst, index) => (
          <div
            className={`firework-burst firework-${burst.color}`}
            key={index}
            style={{
              left: burst.left,
              top: burst.top,
              animationDelay: burst.delay,
            } as CSSProperties}
          >
            {Array.from({ length: 16 }, (_, particle) => (
              <span
                className="firework-particle"
                key={particle}
                style={{ "--angle": `${particle * 22.5}deg` } as CSSProperties}
              />
            ))}
            <span className="firework-core" />
          </div>
        ))}
      </div>
    </>
  );
}
