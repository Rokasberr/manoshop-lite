import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { getPriceLabel, webServices, webServiceOptions, type ServiceSelection, type WebService } from "../data/webServices";
import { getConsultation, serviceDetails } from "../data/consultation";
import { websiteScopes, websiteScopeOptions } from "../data/pricing";
import "./service-consultant.css";

const quickChoices = [
  { service: "refresh", label: "Atnaujinimas", message: "Domina esamos svetainės atnaujinimas." },
  { service: "website", label: "Svetainė", message: "Domina verslo svetainės kūrimas." },
  { service: "booking", label: "Rezervacijos", message: "Domina vizitų rezervacija internetu." },
  { service: "shop", label: "El. parduotuvė", message: "Domina elektroninės parduotuvės kūrimas." }
] as const;

type ConsultationResult = ReturnType<typeof getConsultation> & { message: string };

export default function ServiceConsultant({ onSelect }: { onSelect: (selection: ServiceSelection) => void }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<ConsultationResult>();
  const [busy, setBusy] = useState(false);

  async function recommend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    const consultation = { ...getConsultation(message), message };
    setResult(consultation);
    if (consultation.catalog) return;

    setBusy(true);
    try {
      const response = await fetch("/api/recommend-service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message }),
        signal: AbortSignal.timeout(9500)
      });
      if (!response.ok) throw new Error("Recommendation unavailable");
      const data = await response.json();
      const suggestedService = webServiceOptions.find(id => id === data?.service);
      if (suggestedService && (suggestedService !== "website" || !consultation.service)) {
        setResult({ ...consultation, service: suggestedService });
      }
    } catch {
      // The local recommendation stays visible if the AI service is unavailable.
    } finally {
      setBusy(false);
    }
  }

  const service = result?.service;
  function selectService(selection: WebService) {
    if (panel.current) panel.current.open = false;
    onSelect({ service: selection, industry: result?.industry?.label, message: result?.message || undefined });
  }
  return (
    <section className="section service-consultant" aria-labelledby="consultant-title">
      <details ref={panel}>
        <summary id="consultant-title">
          <MessageCircle className="consultant-open-icon" size={19} aria-hidden="true" />
          <X className="consultant-close-icon" size={19} aria-hidden="true" />
          <span>Kokia svetainė man tiktų?</span>
        </summary>
        <div className="consultant-choices" role="group" aria-label="Greiti pasirinkimai">
          {quickChoices.map(choice => (
            <button type="button" key={choice.service} disabled={busy}
              aria-pressed={result?.service === choice.service}
              onClick={() => { setText(""); setResult({ ...getConsultation(choice.message), service: choice.service, message: choice.message }); }}>
              {choice.label}
            </button>
          ))}
          <button type="button" disabled={busy} aria-pressed={result?.catalog ?? false}
            onClick={() => { setText(""); setResult({ ...getConsultation("Kokios jūsų paslaugos ir kainos?"), message: "" }); }}>
            Visos kainos
          </button>
        </div>
        <form onSubmit={recommend}>
          <textarea id="consultant-message" value={text} onChange={event => { setText(event.target.value); setResult(undefined); }}
            aria-label="Jūsų klausimas" disabled={busy} maxLength={500} required rows={2}
            placeholder="Pvz., turiu autoservisą. Kokia svetainė tiktų?" />
          <button className="button button-primary" disabled={busy || !text.trim()}>{busy ? "Ieškome sprendimo…" : "Gauti rekomendaciją"}</button>
        </form>
        <div className="consultant-result" aria-live="polite">
          {result?.catalog ? (
            <>
              <h3>Paslaugos ir kainos</h3>
              <dl className="consultant-prices">
                {webServiceOptions.map(id => (
                  <div key={id}>
                    <dt><button type="button" className="offers-link" onClick={() => {
                      setResult({ ...result, service: id, catalog: false, message: "" });
                    }}>{webServices[id].name}</button></dt>
                    <dd>{getPriceLabel(id, "start")}</dd>
                  </div>
                ))}
              </dl>
              <p>Tikslią projekto kainą pateikiame įvertinę darbų apimtį.</p>
            </>
          ) : service && result ? (
            <>
              <h3>{webServices[service].name} · {getPriceLabel(service, "start")}</h3>
              {result.industry && <p><strong>{result.industry.label}.</strong> {result.industry.description}</p>}
              <p>{webServices[service].description}</p>
              {service === "website" && (
                <ul className="consultant-scope">
                  {websiteScopeOptions.map(scope => (
                    <li key={scope}>{websiteScopes[scope].name} · {getPriceLabel(service, scope)}</li>
                  ))}
                </ul>
              )}
              <p>{serviceDetails[service]}</p>
              {service === "booking" && (!result.industry || result.industry.id === "beauty") && (
                <a className="offers-link" href="#portfolio" onClick={() => {
                  if (panel.current) panel.current.open = false;
                }}>Žiūrėti „Studio Mademoiselle“</a>
              )}
              <button type="button" className="offers-link" disabled={busy} onClick={() => selectService(service)}>
                Pildyti užklausą <ArrowRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : result && !busy ? <p>Parašykite, kuo užsiimate, ar jau turite svetainę ir ką joje turėtų galėti jūsų klientai.</p> : null}
        </div>
      </details>
    </section>
  );
}
