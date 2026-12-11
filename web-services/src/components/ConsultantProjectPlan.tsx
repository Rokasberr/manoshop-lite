import { Calculator } from "lucide-react";
import { formatEuro, getAffordableWebsiteScope, maintenancePriceLabel, websiteScopeOptions, websiteScopes, type WebsiteScope } from "../data/pricing";
import { getPriceLabel, getStartingPrice, webServices, webServiceOptions, type WebService } from "../data/webServices";
import { validProjectBudget } from "../data/consultation";

type Props = {
  service: WebService;
  scope: WebsiteScope;
  budget?: number;
  deadline?: string;
  maintenance: boolean;
  disabled?: boolean;
  onService: (service: WebService) => void;
  onBudget: (budget?: number) => void;
  onDeadline: (deadline?: string) => void;
  onScope: (scope: WebsiteScope) => void;
  onMaintenance: (maintenance: boolean) => void;
};

export default function ConsultantProjectPlan({
  service, scope, budget, deadline, maintenance, disabled,
  onService, onBudget, onDeadline, onScope, onMaintenance
}: Props) {
  const project = service !== "maintenance";
  const startingPrice = getStartingPrice(service, scope);
  const balance = project && budget !== undefined && startingPrice !== null ? budget - startingPrice : undefined;
  const alternative = service === "website" && budget !== undefined &&
    (startingPrice === null || (balance !== undefined && balance < 0))
    ? getAffordableWebsiteScope(budget)
    : undefined;

  return (
    <fieldset id="consultant-calculator" className="consultant-plan" disabled={disabled}>
      <legend><Calculator size={17} aria-hidden="true" /> Kainos skaičiuoklė</legend>
      <div className="consultant-plan-fields">
        <label>
          <span id="consultant-calc-service-label">Paslauga</span>
          <select aria-labelledby="consultant-calc-service-label" name="consultant-service" value={service} onChange={event => {
            const service = webServiceOptions.find(option => option === event.currentTarget.value);
            if (service) onService(service);
          }}>
            {webServiceOptions.map(option => <option key={option} value={option}>{webServices[option].name}</option>)}
          </select>
        </label>
        {service === "website" && (
          <label>
            <span id="consultant-calc-scope-label">Svetainės apimtis</span>
            <select aria-labelledby="consultant-calc-scope-label" name="consultant-scope" value={scope} onChange={event => {
              const scope = websiteScopeOptions.find(option => option === event.currentTarget.value);
              if (scope) onScope(scope);
            }}>
              {websiteScopeOptions.map(option => (
                <option key={option} value={option}>{websiteScopes[option].name} · {getPriceLabel(service, option)}</option>
              ))}
            </select>
          </label>
        )}
        {project && (
          <>
            <label>
              <span>Projekto biudžetas (€)</span>
              <input type="number" min={1} max={999999} step={1} inputMode="numeric"
                placeholder="Pvz., 500" value={budget ?? ""}
                onChange={event => onBudget(validProjectBudget(event.currentTarget.valueAsNumber))} />
            </label>
            <label className="consultant-maintenance">
              <input type="checkbox" checked={maintenance} onChange={event => onMaintenance(event.currentTarget.checked)} />
              <span>Pridėti mėnesinę priežiūrą</span>
            </label>
          </>
        )}
      </div>
      <div className="consultant-estimate" role="status">
        <dl>
          {project && (
            <div className="consultant-estimate-primary">
              <dt>Projekto kaina</dt>
              <dd>{getPriceLabel(service, scope)}</dd>
            </div>
          )}
          {(!project || maintenance) && (
            <div className={project ? undefined : "consultant-estimate-primary"}>
              <dt>Mėnesinė priežiūra</dt>
              <dd>{maintenancePriceLabel}</dd>
            </div>
          )}
          {balance !== undefined && (
            <div className={balance < 0 ? "consultant-estimate-over" : undefined}>
              <dt>{balance < 0 ? "Viršija biudžetą" : "Likutis nuo pradinės kainos"}</dt>
              <dd>{formatEuro(Math.abs(balance))}</dd>
            </div>
          )}
        </dl>
        {project && (
          <p>{startingPrice === null
            ? "Šios apimties kainą ir atitikimą biudžetui įvertinsime individualiai."
            : "Kaina orientacinė. Papildomas funkcijas įvertinsime atskirai."}</p>
        )}
      </div>
      {alternative && (
        <button type="button" className="offers-link consultant-alternative" onClick={() => onScope(alternative)}>
          Rinktis mažesnę apimtį – {websiteScopes[alternative].name.toLowerCase()} ({getPriceLabel("website", alternative)})
        </button>
      )}
      {project && (
        <div className="consultant-plan-fields consultant-deadline">
          <label>
            <span>Pageidaujama paleidimo data</span>
            <input type="date" value={deadline ?? ""} onChange={event => onDeadline(event.currentTarget.value || undefined)} />
          </label>
        </div>
      )}
    </fieldset>
  );
}
