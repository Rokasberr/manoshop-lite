import type { CSSProperties } from "react";

const cards = [
  [48, 12, 27, -26, 4], [71, 20, 32, 24, -6], [25, 23, 24, -24, 5],
  [52, 29, 30, -29, -7], [84, 36, 20, 36, 7], [16, 40, 23, 24, -4],
  [35, 44, 27, -18, 8], [61, 48, 34, 20, -8], [18, 56, 23, -25, 5],
  [43, 61, 32, 24, -7], [79, 58, 25, -37, 5], [28, 73, 26, -28, 6],
  [60, 74, 26, 20, 5], [47, 86, 23, -20, 5], [76, 86, 23, 28, -6],
];

export function HeroDesignCloud() {
  return (
    <div className="cinema-hero-backdrop" aria-hidden="true">
      <div className="cinema-hero-cloud">
        {cards.map(([x, y, width, yaw, roll], index) => (
          <span
            key={x}
            className="cinema-hero-card"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: `${width}%`,
              backgroundPosition: `${index % 5 * 25}% ${Math.floor(index / 5) * 50}%`,
              "--card-yaw": `${yaw}deg`,
              "--card-roll": `${roll}deg`,
              "--card-drift": `${index % 2 ? -14 : 14}px`,
            } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
