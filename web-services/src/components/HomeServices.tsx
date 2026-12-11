import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { industries } from "../data/industries";
import { webServices, webServiceOptions, type WebService, type ServiceSelection } from "../data/webServices";

type Props = { onSelect: (selection: ServiceSelection) => void };

export function IndustrySection({ onSelect }: Props) {
  const [selected, setSelected] = useState<(typeof industries)[number]>();

  return (
    <section className="cinema-industries cinema-wrap" aria-labelledby="industries-title">
      <h2 id="industries-title">Svetainės pagal jūsų veiklą</h2>
      <IndustryChoices choices={industries.slice(0, 4)} selected={selected} onChoose={setSelected} />
      <details className="cinema-industry-more" open={selected && industries.indexOf(selected) >= 4 ? true : undefined}>
        <summary>Daugiau veiklų</summary>
        <IndustryChoices choices={industries.slice(4)} selected={selected} onChoose={setSelected} />
      </details>
      <div aria-live="polite">
        {selected && (
          <div className="cinema-industry-detail">
            <p>{selected.description}</p>
            <div className="cinema-industry-actions">
              {selected.label === "Grožio salonams" && <a className="cinema-text-link" href="#portfolio">Žiūrėti salono svetainę</a>}
              <button
                type="button"
                className="cinema-text-link"
                onClick={() => onSelect({ service: selected.service, industry: selected.label })}
              >
                Pildyti užklausą <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

type Industry = (typeof industries)[number];

function IndustryChoices({ choices, selected, onChoose }: {
  choices: Industry[];
  selected: Industry | undefined;
  onChoose: (industry: Industry) => void;
}) {
  return (
    <ul className="cinema-industry-choices">
      {choices.map((industry) => (
        <li key={industry.label}>
          <button type="button" aria-pressed={selected === industry} onClick={() => onChoose(industry)}>
            <industry.icon size={23} aria-hidden="true" />
            <span>{industry.label}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

const serviceBenefits = {
  refresh: "Atnaujinkite dizainą ir palengvinkite naudojimą telefonu.",
  website: "Pristatykite paslaugas ir rinkite klientų užklausas.",
  booking: "Leiskite klientams patiems išsirinkti laisvą laiką.",
  shop: "Priimkite užsakymus ir mokėjimus internetu.",
  saas: "Suteikite klientams paskyras ir prieigą prie jų duomenų.",
  maintenance: "Pasirūpinsime atnaujinimais ir smulkiais turinio pakeitimais."
} satisfies Record<WebService, string>;

export function ServicesSection({ onSelect }: Props) {
  return (
    <section id="paslaugos" className="cinema-paper" aria-labelledby="services-title">
      <div className="cinema-wrap cinema-section">
        <div className="cinema-section-intro" data-reveal>
          <h2 id="services-title">Paslaugos ir kainos</h2>
          <p>Tikslią projekto kainą pateiksime įvertinę svetainės funkcijas ir darbų apimtį.</p>
        </div>
        <div id="kainos" className="cinema-pricing" data-reveal>
          <ul aria-label="Paslaugos ir kainos">
            {webServiceOptions.map((id) => {
              const service = webServices[id];

              return (
                <li key={id}>
                  <button type="button" aria-labelledby={`service-${id}-title service-${id}-price`}
                    aria-describedby={`service-${id}-benefit`} onClick={() => onSelect({ service: id })}>
                    <span className="cinema-service-icon"><service.icon size={22} aria-hidden="true" /></span>
                    <span id={`service-${id}-title`} className="cinema-service-title">{service.title}</span>
                    <span id={`service-${id}-benefit`} className="cinema-service-benefit">{serviceBenefits[id]}</span>
                    <span className="cinema-service-footer">
                      <strong id={`service-${id}-price`}>{id === "maintenance" ? service.price : `nuo ${service.price}`}</strong>
                      <ArrowRight size={19} aria-hidden="true" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
