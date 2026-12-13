import type { CSSProperties } from "react";
import "../styles/design-collage.css";

const designs = [
  ["APEX Motorworks", 48, 12], ["Velia", 68, 17], ["EMBER", 29, 21],
  ["Northline", 51, 26], ["Dirbtuvės", 79, 32], ["Monolitas", 20, 36],
  ["Balta", 38, 40], ["Letena", 63, 43], ["Atostogos", 24, 53],
  ["Ąžuolo terasos", 48, 56], ["LEX", 76, 57], ["Trasa", 33, 69],
  ["Balansas", 61, 71], ["Pušynas", 47, 85], ["Žiedas", 72, 83],
] as const;

type Props = {
  copy: (lithuanian: string, english: string) => string;
};

function designPosition(index: number) {
  return `${(index % 5) * 25}% ${Math.floor(index / 5) * 50}%`;
}

export function DesignCollage({ copy }: Props) {
  return (
    <section className="design-collage" aria-labelledby="design-collage-title">
      <div className="design-collage-stage">
        <div className="design-collage-copy">
          <h3 id="design-collage-title">
            <em>{copy("Svetainių dizaino", "Website design")}</em>
            <strong>{copy("Galerija", "Gallery")}</strong>
          </h3>
          <p>{copy("15 dizaino koncepcijų skirtingiems verslams.", "15 design concepts for different businesses.")}</p>
        </div>
        <div className="design-collage-cloud" aria-hidden="true">
          {designs.map(([name, x, y], index) => (
            <span
              key={name}
              className="design-collage-tile design-collage-image"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                backgroundPosition: designPosition(index),
                "--tile-turn": `${(index % 2 ? -1 : 1) * (22 + (index % 5) * 6)}deg`,
                "--tile-delay": `${-(index % 5) * 1.4}s`,
              } as CSSProperties}
            />
          ))}
        </div>
      </div>
      <details className="design-collage-details">
        <summary>{copy("Peržiūrėti visus dizainus", "Explore all designs")} <span aria-hidden="true">↓</span></summary>
        <ul className="design-collage-grid">
          {designs.map(([name], index) => (
            <li key={name}>
              <span className="design-collage-image" style={{ backgroundPosition: designPosition(index) }} aria-hidden="true" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </details>
      <a className="design-collage-gallery-link" href="/dizaino-galerija">
        {copy("Atidaryti dizaino galeriją", "Open the design gallery")} ↗
      </a>
    </section>
  );
}
