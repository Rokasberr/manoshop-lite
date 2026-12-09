import { useState } from "react";
import {
  ArrowRight, BriefcaseBusiness, Calculator, Fence, Flower2, Hammer, HardHat, PawPrint,
  Plane, Scale, Scissors, Smile, Trees, Truck, UtensilsCrossed, Wrench
} from "lucide-react";
import { webServices, webServiceOptions, type WebService, type ProjectService, type ServiceSelection } from "../data/webServices";

const industries = [
  { label: "Autoservisams", icon: Wrench, service: "booking", description: "Parodykite paslaugas ir leiskite vairuotojams rezervuoti apsilankymą internetu." },
  { label: "Grožio salonams", icon: Scissors, service: "booking", description: "Pateikite paslaugas ir kainas, o klientams leiskite pasirinkti specialistą ir laisvą vizito laiką." },
  { label: "Restoranams", icon: UtensilsCrossed, service: "booking", description: "Pateikite meniu, darbo laiką ir staliukų rezervaciją vienoje vietoje." },
  { label: "Paslaugų verslui", icon: BriefcaseBusiness, service: "website", description: "Aiškiai pristatykite, ką siūlote, ir suteikite klientams patogų būdą pateikti užklausą." },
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
