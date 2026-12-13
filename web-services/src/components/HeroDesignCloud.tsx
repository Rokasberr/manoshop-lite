import type { CSSProperties } from "react";
import { HeroMist } from "./HeroMist";

const cards = [
  [49, 13, 30, -22, 4], [72, 26, 33, 17, -6], [25, 22, 25, -18, 5],
  [48, 36, 27, -22, -5], [86, 45, 20, 29, 7], [15, 42, 22, 24, -4],
  [30, 43, 26, -16, 5], [62, 53, 38, 15, -5], [19, 62, 25, -23, 5],
  [43, 65, 27, 21, -6], [82, 64, 21, -29, 5], [29, 80, 23, -22, 6],
  [59, 76, 25, 17, 5], [49, 89, 19, -20, 4], [75, 85, 23, 23, -6],
];

export function HeroDesignCloud() {
  return (
    <div className="cinema-hero-backdrop" aria-hidden="true">
      <HeroMist />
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
              "--card-delay": `${index % 5 * 80}ms`,
              "--card-drift": `${index % 2 ? -14 : 14}px`,
            } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
