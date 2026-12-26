"use client";

const flakes = Array.from({ length: 36 }, (_, i) => i);

export default function SeasonalSnow() {
  return (
    <>
      <div className="seasonal-snow" aria-hidden="true">
        {flakes.map((flake) => (
          <span className="snowflake" key={flake}>❄</span>
        ))}
      </div>
      <div className="seasonal-greeting" aria-label="Merry Christmas and Happy New Year 2027">
        <span className="seasonal-greeting-star">✦</span>
        <span>Merry Christmas</span>
        <i />
        <span>Happy New Year 2027</span>
        <span className="seasonal-greeting-star">✦</span>
      </div>
    </>
  );
}
