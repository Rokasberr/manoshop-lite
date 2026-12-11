import { formatEuro, websiteScopeOptions, websiteScopes, type WebsiteScope } from "../data/pricing";
import { getPriceLabel, getStartingPrice, type ProjectService } from "../data/webServices";
import { validProjectBudget } from "../data/consultation";

type Props = {
  service: ProjectService;
  scope: WebsiteScope;
  budget?: number;
  deadline?: string;
  disabled?: boolean;
  onBudget: (budget?: number) => void;
  onDeadline: (deadline?: string) => void;
  onScope: (scope: WebsiteScope) => void;
};

export default function ConsultantProjectPlan({ service, scope, budget, deadline, disabled, onBudget, onDeadline, onScope }: Props) {
  const startingPrice = getStartingPrice(service, scope);
  const exceedsBudget = budget !== undefined && startingPrice !== null && budget < startingPrice;
  const alternative = exceedsBudget && service === "website"
    ? [...websiteScopeOptions].reverse().find(option => {
        const price = websiteScopes[option].startingPrice;
        return price !== null && price <= budget;
      })
    : undefined;

  return (
    <fieldset className="consultant-plan" disabled={disabled}>
      <legend>Biudžetas ir paleidimas</legend>
      <div className="consultant-plan-fields">
        <label>
          <span>Didžiausias biudžetas (€)</span>
          <input type="number" min={1} max={999999} step={1} inputMode="numeric"
            placeholder="Pvz., 500" value={budget ?? ""}
            onChange={event => onBudget(validProjectBudget(event.currentTarget.valueAsNumber))} />
        </label>
        <label>
          <span>Pageidaujama paleidimo data</span>
          <input type="date" value={deadline ?? ""} onChange={event => onDeadline(event.currentTarget.value || undefined)} />
        </label>
      </div>
      {budget !== undefined && (
        <div className="consultant-budget-feedback" role="status">
          {startingPrice === null ? (
            <p>Į užklausą įtrauksime {formatEuro(budget)} biudžetą. Šios apimties kainą įvertinsime individualiai.</p>
          ) : exceedsBudget ? (
            <p>Pradinė pasirinktos apimties kaina biudžetą viršija <strong>{formatEuro(startingPrice - budget)}</strong>.
              {!alternative && " Užklausoje galime aptarti, kuriuos darbus verta atlikti pirmiausia."}</p>
          ) : (
            <p>Pradinė kaina telpa į <strong>{formatEuro(budget)}</strong> biudžetą. Tikslią kainą patvirtinsime įvertinę funkcijas.</p>
          )}
        </div>
      )}
      {alternative && (
        <button type="button" className="offers-link consultant-alternative" onClick={() => onScope(alternative)}>
          Rinktis mažesnę apimtį – {websiteScopes[alternative].name.toLowerCase()} ({getPriceLabel("website", alternative)})
        </button>
      )}
    </fieldset>
  );
}
