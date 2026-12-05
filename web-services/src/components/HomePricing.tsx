import { useState } from "react";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { maintenancePriceLabel, websiteScopes, websiteScopeOptions, type WebsiteScope } from "../data/pricing";
import { getPriceLabel, projectServices, projectServiceOptions, type ProjectService, type ServiceSelection } from "../data/webServices";

const offers = [
  {
    service: "website",
    title: "Svetainė",
    price: websiteScopes.start.priceLabel,
    description: "Vienkartinė kūrimo kaina",
    includes: ["Dizainas pritaikytas jūsų verslui", "Patogi peržiūra telefone", "Kontaktų ir užklausų forma", "SEO pagrindai, domenas ir SSL"]
  },
  {
    service: "maintenance",
    title: "Svetainės priežiūra",
    price: maintenancePriceLabel,
    description: "Pasirenkama po paleidimo",
    includes: ["Techniniai atnaujinimai", "Svetainės veikimo patikra", "Smulkūs turinio pakeitimai pagal susitarimą"]
  },
  {
    service: "shop",
    title: "El. parduotuvė",
    price: websiteScopes.custom.priceLabel,
    description: "Pasiūlymas pagal projekto apimtį",
    includes: ["Prekių katalogas ir krepšelis", "Atsiskaitymas internetu", "Užsakymų valdymas"]
  }
] as const;

type Props = { onSelect: (selection: ServiceSelection) => void };

function PriceEstimator({ onSelect }: Props) {
  const [service, setService] = useState<ProjectService>("website");
  const [scope, setScope] = useState<WebsiteScope>("start");
  const [maintenance, setMaintenance] = useState(false);

  return (
    <section id="skaiciuokle" className="estimate-panel" aria-labelledby="estimate-title">
      <div>
        <h3 id="estimate-title">Svetainės kainos skaičiuoklė</h3>
        <p>Pasirinkite projekto tipą ir sužinokite orientacinę kainą.</p>
        <div className="estimate-fields">
          <label>
            <span>Projekto tipas</span>
            <select value={service} onChange={(event) => setService(event.target.value as ProjectService)}>
              {projectServiceOptions.map((id) => <option key={id} value={id}>{projectServices[id].name}</option>)}
            </select>
          </label>
          {service === "website" && (
            <label>
              <span>Svetainės apimtis</span>
              <select value={scope} onChange={(event) => setScope(event.target.value as WebsiteScope)}>
                {websiteScopeOptions.map((id) => <option key={id} value={id}>{websiteScopes[id].name}</option>)}
              </select>
            </label>
          )}
        </div>
        <label className="estimate-maintenance">
          <input type="checkbox" checked={maintenance} onChange={(event) => setMaintenance(event.target.checked)} />
          <span>Pridėti priežiūrą už {maintenancePriceLabel}</span>
        </label>
      </div>
      <div className="estimate-total">
        <div role="status">
          <span>Orientacinė kūrimo kaina</span>
          <strong>{getPriceLabel(service, scope)}</strong>
          {maintenance && <p>Priežiūra · {maintenancePriceLabel}</p>}
        </div>
        <button type="button" className="button button-primary" onClick={() => onSelect({ service, scope, maintenance })}>
          Gauti pasiūlymą <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export default function HomePricing({ onSelect }: Props) {
  return (
    <section id="kainos" className="section home-pricing" aria-labelledby="pricing-title">
      <div className="section-intro" data-reveal>
        <h2 id="pricing-title">Svetainių kūrimo kainos</h2>
        <p>Vienkartinis kūrimas ir pasirenkama mėnesinė priežiūra.</p>
      </div>

      <div className="offer-grid">
        {offers.map((offer) => (
          <article className={offer.service === "website" ? "offer-card offer-card-featured" : "offer-card"} key={offer.service} data-reveal>
            <h3>{offer.title}</h3>
            <p className="offer-price">{offer.service === "website" && <small>nuo</small>} {offer.price}</p>
            <p className="offer-description">{offer.description}</p>
            <ul>
              {offer.includes.map((item) => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}
            </ul>
            {offer.service === "website" ? (
              <a className="button button-primary" href="#skaiciuokle">
                Skaičiuoti kainą <ArrowDown size={16} aria-hidden="true" />
              </a>
            ) : (
              <button type="button" className="offers-link" onClick={() => onSelect({ service: offer.service })}>
                {offer.service === "maintenance" ? "Aptarti priežiūrą" : "Aptarti parduotuvę"} <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
          </article>
        ))}
      </div>
      <PriceEstimator onSelect={onSelect} />
      <div id="kainos-skaiciavimas" className="estimate-explanation">
        <h3>Kaip skaičiuojame kainą</h3>
        <p>Verslo svetainės kaina priklauso nuo puslapių skaičiaus, dizaino ir funkcijų. Rezervacijų sistemoms, el. parduotuvėms ir SaaS sprendimams sąmatą paruošiame įvertinę funkcijas ir integracijas. Tikslią kainą pateikiame pasiūlyme prieš pradedant darbus.</p>
      </div>
    </section>
  );
}
