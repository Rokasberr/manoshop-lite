import { copy } from "../lib/language";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { getPriceLabel, webServices, webServiceOptions, type ServiceSelection, type WebService } from "../data/webServices";
import "./service-consultant.css";

const quickChoices = [
  { service: "refresh", label: copy("Atnaujinimas", "Redesign"), message: copy("Domina esamos svetainės atnaujinimas.", "I'm interested in redesigning my existing website.") },
  { service: "website", label: copy("Svetainė", "Website"), message: copy("Domina verslo svetainės kūrimas.", "I'm interested in a new business website.") },
  { service: "booking", label: copy("Rezervacijos", "Bookings"), message: copy("Domina vizitų rezervacija internetu.", "I'd like to take bookings online.") },
  { service: "shop", label: copy("El. parduotuvė", "Online store"), message: copy("Domina elektroninės parduotuvės kūrimas.", "I'm interested in building an online store.") }
] as const;

function matchService(text: string): WebService | undefined {
  const request = text.toLowerCase();
  if (/rezerv|vizit|laisv.*laik|registracij|book|appointment|reservation/.test(request)) return "booking";
  if (/parduotuv|prek|krepšel|e[ .-]?komerc|store|shop|e[ .-]?commerce|cart/.test(request)) return "shop";
  if (/saas|paskyr|skydel|klient.*zon|portal|dashboard|account/.test(request)) return "saas";
  if (/atnaujin|perdary|perkur|redizain|redesign|refresh|revamp/.test(request)) return "refresh";
  if (/priežiūr|gedim|maintenance|support/.test(request)) return "maintenance";
  if (/svetain|puslap|paslaug.*pristat|website|landing page/.test(request)) return "website";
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
          <span>{copy("Kokia svetainė man tiktų?", "What kind of website do I need?")}</span>
        </summary>
        <div className="consultant-choices" role="group" aria-label={copy("Greiti pasirinkimai", "Quick options")}>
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
            aria-label={copy("Jūsų klausimas", "Your question")} disabled={busy} maxLength={500} required rows={2}
            placeholder={copy("Pvz., noriu priimti rezervacijas internetu", "For example, I want to take bookings online")} />
          <button className="button button-primary" disabled={busy || !text.trim()}>{busy ? copy("Ieškome sprendimo…", "Finding a solution…") : copy("Gauti rekomendaciją", "Get a recommendation")}</button>
        </form>
        <div className="consultant-result" aria-live="polite">
          {service && result ? (
            <>
              {result.ai && <small>{copy("AI rekomendacija", "AI recommendation")}</small>}
              <h3>{webServices[service].name} · {getPriceLabel(service, "start")}</h3>
              <p>{webServices[service].description}</p>
              {service === "booking" && <a className="offers-link" href="#portfolio">{copy("Žiūrėti „Studio Mademoiselle“", "View Studio Mademoiselle")}</a>}
              <button type="button" className="offers-link" onClick={() => {
                if (panel.current) panel.current.open = false;
                onSelect({ service, message: result.message });
              }}>
                {copy("Pildyti užklausą ", "Send an enquiry ")}<ArrowRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : result ? <p>{copy("Pasirinkite vieną iš pasiūlymų arba patikslinkite klausimą.", "Pick an option or add more detail to your question.")}</p> : null}
        </div>
      </details>
    </section>
  );
}
