import { useRef, useState } from "react";
import { ArrowRight, Maximize2, X } from "lucide-react";
import { copy } from "../lib/language";
import type { ServiceSelection } from "../data/webServices";

const galleries = {
  advertising: {
    label: copy("Reklamos pavyzdžiai", "Advertising examples"),
    note: copy("Reklamos koncepcijos", "Ad concepts"),
    items: [
      { image: "salon-booking", title: copy("Salono rezervacijos", "Salon bookings"), description: copy("Reklamos tikslas – paskatinti klientes rezervuoti vizitą telefonu.", "Campaign goal – encourage clients to book a visit from their phone.") },
      { image: "website-redesign", title: copy("Svetainės atnaujinimas", "Website redesign"), description: copy("Reklamos tikslas – gauti užklausų dėl esamos svetainės atnaujinimo.", "Campaign goal – generate enquiries about redesigning an existing website.") },
      { image: "stilloak-web", title: "Stilloak Web", description: copy("Dvikalbė reklama, pristatanti svetainių kūrimo paslaugas.", "A bilingual ad introducing website development services.") }
    ]
  },
  design: {
    label: copy("Dizaino maketai", "Design mockups"),
    note: copy("Svetainių dizaino koncepcijos", "Website design concepts"),
    items: [
      { image: "velia", title: "Velia Hair Studio", description: copy("Grožio salono svetainė su paslaugomis ir kvietimu rezervuoti vizitą.", "A salon website concept featuring services and a booking invitation.") },
      { image: "apex", title: "Apex Motorworks", description: copy("Autoserviso svetainės maketas su aiškiai išdėstytomis paslaugomis.", "An auto workshop website mockup with a clear service overview.") },
      { image: "forma", title: "FORMA NT", description: copy("Nekilnojamojo turto katalogo ir objektų pristatymo dizainas.", "A design for a real estate catalogue and property listings.") }
    ]
  }
} as const;

type Gallery = keyof typeof galleries;
type Example = (typeof galleries)[Gallery]["items"][number];

function exampleImage(example: Example) {
  return `/service-examples/${example.image}.webp`;
}

export default function ServiceExamples({ onSelect }: { onSelect: (selection: ServiceSelection) => void }) {
  const [gallery, setGallery] = useState<Gallery>("advertising");
  const [example, setExample] = useState<Example>();
  const dialog = useRef<HTMLDialogElement>(null);
  const current = galleries[gallery];

  return (
    <section id="paslaugu-pavyzdziai" className="cinema-service-examples" aria-labelledby="service-examples-title">
      <div className="cinema-examples-header">
        <h3 id="service-examples-title">{copy("Paslaugų pavyzdžiai", "Service examples")}</h3>
        <div className="cinema-example-switch" role="group" aria-label={copy("Pavyzdžių galerija", "Example gallery")}>
          {(["advertising", "design"] as const).map((id) => (
            <button key={id} type="button" aria-pressed={gallery === id} onClick={() => setGallery(id)}>
              {galleries[id].label}
            </button>
          ))}
        </div>
      </div>
      <p className="cinema-example-note">{current.note}</p>
      <ul className="cinema-example-grid">
        {current.items.map((item) => (
          <li key={item.image}>
            <button type="button" className="cinema-example-image" onClick={() => {
              setExample(item);
              dialog.current?.showModal();
            }} aria-label={copy(`Padidinti maketą „${item.title}“`, `Enlarge ${item.title} mockup`)}>
              <img src={exampleImage(item)} alt="" loading="lazy" decoding="async" />
              <span><Maximize2 size={17} aria-hidden="true" /></span>
            </button>
            <div className="cinema-example-copy">
              <h4>{item.title}</h4>
              <p>{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="cinema-button cinema-example-cta" onClick={() => onSelect({ service: gallery })}>
        {copy("Noriu panašaus sprendimo", "I want something similar")} <ArrowRight size={18} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="cinema-example-dialog" aria-labelledby="example-dialog-title" onClose={() => setExample(undefined)}>
        <div className="cinema-example-dialog-header">
          <h4 id="example-dialog-title">{example?.title}</h4>
          <button type="button" autoFocus aria-label={copy("Uždaryti", "Close")} onClick={() => dialog.current?.close()}>
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        {example && <img src={exampleImage(example)} alt={example.title} />}
      </dialog>
    </section>
  );
}
