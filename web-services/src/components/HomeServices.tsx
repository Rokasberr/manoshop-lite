import { useState } from "react";
import {
  ArrowDown, ArrowRight, Calculator, Fence, Flower2, Hammer, HardHat, PawPrint,
  Plane, ReceiptText, Scale, Scissors, Smile, Trees, Truck, UtensilsCrossed, Wrench
} from "lucide-react";
import { projectServices, projectServiceOptions, type ProjectService, type ServiceSelection } from "../data/webServices";

const industries = [
  { label: "Autoservisams", icon: Wrench, service: "booking", description: "Parodykite paslaugas ir leiskite vairuotojams rezervuoti apsilankymą internetu." },
  { label: "Grožio salonams", icon: Scissors, service: "booking", description: "Pateikite paslaugas ir kainas, o klientams leiskite pasirinkti specialistą ir laisvą vizito laiką." },
  { label: "Restoranams", icon: UtensilsCrossed, service: "booking", description: "Pateikite meniu, darbo laiką ir staliukų rezervaciją vienoje vietoje." },
  { label: "Meistrams", icon: Hammer, service: "website", description: "Rodykite atliktus darbus, aptarnaujamą teritoriją ir priimkite užklausas dėl naujų darbų." },
  { label: "Statybininkams", icon: HardHat, service: "website", description: "Pristatykite paslaugas ir įgyvendintus objektus. Klientai galės pateikti užklausą dėl sąmatos." },
  { label: "Odontologams", icon: Smile, service: "booking", description: "Pristatykite specialistus ir paslaugas, o pacientams suteikite galimybę užsiregistruoti vizitui." },
  { label: "Veterinarams", icon: PawPrint, service: "booking", description: "Aiškiai pateikite klinikos paslaugas, darbo laiką ir registraciją vizitui." },
  { label: "Kelionių organizatoriams", icon: Plane, service: "website", description: "Skelbkite kelionių maršrutus, datas ir kainas bei rinkite užklausas dėl vietų." },
  { label: "Terasų meistrams", icon: Fence, service: "website", description: "Parodykite terasų pavyzdžius, medžiagas ir pasiūlykite užklausos formą sąmatai gauti." },
  { label: "Advokatams", icon: Scale, service: "website", description: "Pristatykite praktikos sritis ir specialistus bei suteikite aiškų būdą susisiekti." },
  { label: "Transporto įmonėms", icon: Truck, service: "website", description: "Aprašykite vežimo paslaugas ir priimkite užklausas su maršruto bei krovinio informacija." },
  { label: "Buhalteriams", icon: Calculator, service: "website", description: "Paaiškinkite apskaitos paslaugas ir leiskite įmonėms pateikti užklausą dėl pasiūlymo." },
  { label: "Sodyboms", icon: Trees, service: "booking", description: "Parodykite erdves, nakvynės galimybes ir klientams aktualias laisvas datas." },
  { label: "Gėlių salonams", icon: Flower2, service: "shop", description: "Sukelkite puokščių katalogą ir priimkite užsakymus atsiėmimui arba pristatymui." }
] satisfies { label: string; icon: typeof Wrench; service: ProjectService; description: string }[];

type Props = { onSelect: (selection: ServiceSelection) => void };

export function IndustrySection({ onSelect }: Props) {
  const [selected, setSelected] = useState<(typeof industries)[number]>();

  return (
    <section className="section industries-section" aria-labelledby="industries-title">
      <div className="industry-actions">
        <a className="industry-action industry-action-primary" href="#skaiciuokle">
          <Calculator size={19} aria-hidden="true" />
          Suskaičiuoti savo svetainės kainą
          <ArrowDown size={16} aria-hidden="true" />
        </a>
        <a className="industry-action" href="#kainos-skaiciavimas">
          <ReceiptText size={19} aria-hidden="true" />
          Kaip skaičiuojame kainą
          <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
      <h2 id="industries-title">Svetainės pagal jūsų veiklą</h2>
      <ul className="industry-choices">
        {industries.map((industry) => (
          <li key={industry.label}>
            <button type="button" aria-pressed={selected === industry} onClick={() => setSelected(industry)}>
              <industry.icon size={18} aria-hidden="true" />
              {industry.label}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        {selected && (
          <div className="industry-detail">
            <p>{selected.description}</p>
            <div className="industry-detail-actions">
              {selected.label === "Grožio salonams" && <a className="offers-link" href="#portfolio">Žiūrėti salono svetainę</a>}
              <button
                type="button"
                className="offers-link"
                onClick={() => onSelect({ service: selected.service, industry: selected.label })}
              >
                Aptarti projektą <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function ServicesSection({ onSelect }: Props) {
  return (
    <div className="services-band">
      <section id="paslaugos" className="section services-section" aria-labelledby="services-title">
        <div className="section-intro services-intro" data-reveal>
          <span>Paslaugos</span>
          <h2 id="services-title">Nuo svetainės iki <em>verslo sistemos.</em></h2>
          <p>Sprendimą parenkame pagal tai, ką jūsų klientai turi galėti atlikti svetainėje ir ką norite valdyti patys.</p>
          <a className="button button-primary" href="#kainos">
            Peržiūrėti kainas <ArrowDown size={17} aria-hidden="true" />
          </a>
        </div>
        <ul className="services-list" data-reveal>
          {projectServiceOptions.map((id) => {
            const service = projectServices[id];

            return (
              <li key={id}>
                <span className="service-icon"><service.icon size={22} aria-hidden="true" /></span>
                <div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
                <button
                  type="button"
                  className="offers-link"
                  aria-label={`Aptarti paslaugą „${service.name}“`}
                  onClick={() => onSelect({ service: id })}
                >
                  Aptarti <ArrowRight size={16} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
