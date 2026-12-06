import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { getPriceLabel, webServices, webServiceOptions, type ServiceSelection, type WebService } from "../data/webServices";
import "./service-consultant.css";

const quickChoices = [
  { service: "refresh", label: "Atnaujinimas", message: "Domina esamos svetainės atnaujinimas." },
  { service: "website", label: "Svetainė", message: "Domina verslo svetainės kūrimas." },
  { service: "booking", label: "Rezervacijos", message: "Domina vizitų rezervacija internetu." },
  { service: "shop", label: "El. parduotuvė", message: "Domina elektroninės parduotuvės kūrimas." }
] as const;

function matchService(text: string): WebService | undefined {
  const request = text.toLowerCase();
  if (/rezerv|vizit|laisv.*laik|registracij/.test(request)) return "booking";
  if (/parduotuv|prek|krepšel|e[ .-]?komerc/.test(request)) return "shop";
  if (/saas|paskyr|skydel|klient.*zon/.test(request)) return "saas";
  if (/atnaujin|perdary|perkur|redizain/.test(request)) return "refresh";
  if (/priežiūr|gedim/.test(request)) return "maintenance";
  if (/svetain|puslap|paslaug.*pristat/.test(request)) return "website";
}

export default function ServiceConsultant({ onSelect }: { onSelect: (selection: ServiceSelection) => void }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ service?: WebService; message: string; ai: boolean }>();
  const [busy, setBusy] = useState(false);

  async function recommend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setResult(undefined);
    try {
      const response = await fetch("/api/recommend-service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message }),
        signal: AbortSignal.timeout(9500)
      });
      if (!response.ok) throw new Error("Recommendation unavailable");
      const data = await response.json();
      setResult({ service: webServiceOptions.find(id => id === data.service), message, ai: true });
    } catch {
      setResult({ service: matchService(message), message, ai: false });
    } finally {
      setBusy(false);
    }
  }

  const service = result?.service;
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
              onClick={() => { setText(""); setResult({ service: choice.service, message: choice.message, ai: false }); }}>
              {choice.label}
            </button>
          ))}
        </div>
        <form onSubmit={recommend}>
          <textarea id="consultant-message" value={text} onChange={event => { setText(event.target.value); setResult(undefined); }}
            aria-label="Jūsų klausimas" disabled={busy} maxLength={500} required rows={2}
            placeholder="Pvz., noriu priimti rezervacijas internetu" />
          <button className="button button-primary" disabled={busy || !text.trim()}>{busy ? "Ieškome sprendimo…" : "Gauti rekomendaciją"}</button>
        </form>
        <div className="consultant-result" aria-live="polite">
          {service && result ? (
            <>
              {result.ai && <small>AI rekomendacija</small>}
              <h3>{webServices[service].name} · {getPriceLabel(service, "start")}</h3>
              <p>{webServices[service].description}</p>
              {service === "booking" && <a className="offers-link" href="#portfolio">Žiūrėti „Studio Mademoiselle“</a>}
              <button type="button" className="offers-link" onClick={() => {
                if (panel.current) panel.current.open = false;
                onSelect({ service, message: result.message });
              }}>
                Pildyti užklausą <ArrowRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : result ? <p>Pasirinkite vieną iš pasiūlymų arba patikslinkite klausimą.</p> : null}
        </div>
      </details>
    </section>
  );
}
