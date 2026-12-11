import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import { getPriceLabel, webServices, webServiceOptions, type ServiceSelection, type WebService } from "../data/webServices";
import { findProjectBudget, getConsultation, serviceDetails, serviceRequirements, type Recommendation } from "../data/consultation";
import { formatEuro, getBudgetRange, websiteScopes, websiteScopeOptions } from "../data/pricing";
import ConsultantProjectPlan from "./ConsultantProjectPlan";
import "./service-consultant.css";

const quickChoices = [
  { service: "refresh", label: "Atnaujinimas", message: "Domina esamos svetainės atnaujinimas." },
  { service: "website", label: "Svetainė", message: "Domina verslo svetainės kūrimas." },
  { service: "booking", label: "Rezervacijos", message: "Domina vizitų rezervacija internetu." },
  { service: "shop", label: "El. parduotuvė", message: "Domina elektroninės parduotuvės kūrimas." }
] as const;

type ChatTurn = { question: string; reply: string };

type ConsultationResult = Recommendation & {
  messages: string[];
  requirements: string[];
  budget?: number;
  deadline?: string;
  turns: ChatTurn[];
  aiUnavailable?: boolean;
};

export default function ServiceConsultant({ onSelect }: { onSelect: (selection: ServiceSelection) => void }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const latestReply = useRef<HTMLParagraphElement>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<ConsultationResult>();
  const [busy, setBusy] = useState(false);
  const service = result?.service;
  const catalog = result?.catalog ?? false;
  const latestMessage = result?.messages.at(-1);
  const replyText = result?.turns.at(-1)?.reply;

  useEffect(() => {
    if (answer.current && panel.current && (latestMessage || service || catalog)) {
      const reply = latestReply.current;
      if (reply) {
        panel.current.scrollTop += reply.getBoundingClientRect().top - panel.current.getBoundingClientRect().top - 12;
      } else {
        panel.current.scrollTop = answer.current.offsetTop - 12;
      }
    }
  }, [latestMessage, service, catalog, replyText]);

  async function recommend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = text.trim();
    if (!message || busy) return;

    const recommendation = getConsultation(message, result);
    const messages = [...(result?.messages ?? []), message].slice(-3);
    const sameService = recommendation.service === result?.service;
    const consultation: ConsultationResult = {
      ...recommendation,
      messages,
      scope: recommendation.scope ?? (sameService ? result?.scope : undefined),
      requirements: sameService ? result?.requirements ?? [] : [],
      budget: findProjectBudget(message) ?? result?.budget,
      deadline: result?.deadline,
      turns: result?.turns ?? []
    };
    setText("");
    setResult(consultation);
    if (consultation.catalog) return;

    setBusy(true);
    try {
      const history = consultation.turns.flatMap(turn => [
        { role: "user", content: turn.question },
        { role: "assistant", content: turn.reply }
      ]);
      const response = await fetch("/api/recommend-service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message, history }),
        signal: AbortSignal.timeout(11_500)
      });
      if (!response.ok) throw new Error("Consultant unavailable");
      const data = await response.json();
      if (typeof data?.reply !== "string" || !data.reply.trim()) throw new Error("Consultant returned an empty reply");
      const aiService = webServiceOptions.find(id => id === data.service);
      // A quote the visitor has already customized stays selected during follow-up questions.
      const service = result?.scope || result?.requirements.length
        ? consultation.service ?? aiService
        : aiService ?? consultation.service;
      setResult({
        ...consultation,
        service,
        scope: service === consultation.service ? consultation.scope : undefined,
        requirements: service === consultation.service ? consultation.requirements : [],
        turns: [...consultation.turns, { question: message, reply: data.reply }].slice(-3)
      });
    } catch {
      setResult({ ...consultation, aiUnavailable: true });
    } finally {
      setBusy(false);
    }
  }

  function startConsultation(message: string, selectedService?: WebService) {
    setText("");
    setResult({
      ...getConsultation(message),
      ...(selectedService ? { service: selectedService } : {}),
      messages: selectedService ? [message] : [],
      requirements: [],
      turns: []
    });
  }

  function selectService(selection: WebService, consultation: ConsultationResult) {
    const budget = selection !== "maintenance" ? consultation.budget : undefined;
    const deadline = selection !== "maintenance" ? consultation.deadline : undefined;
    const details = [
      consultation.requirements.length > 0 && `Papildomi poreikiai – ${consultation.requirements.join(", ")}.`,
      budget !== undefined && `Didžiausias projekto biudžetas – ${formatEuro(budget)}.`,
      deadline && `Pageidaujamas paleidimas – ${deadline}.`
    ].filter(Boolean);
    const message = [...consultation.messages, ...details].join("\n\n");
    if (panel.current) panel.current.open = false;
    onSelect({
      service: selection, scope: consultation.scope, industry: consultation.industry?.label,
      budget: budget === undefined ? undefined : getBudgetRange(budget), message: message || undefined
    });
  }

  return (
    <section className="section service-consultant" aria-labelledby="consultant-title">
      <details ref={panel}>
        <summary id="consultant-title">
          <MessageCircle className="consultant-open-icon" size={19} aria-hidden="true" />
          <X className="consultant-close-icon" size={19} aria-hidden="true" />
          <span>„Stilloak Web“ konsultantas</span>
        </summary>
        <div className="consultant-choices" role="group" aria-label="Greiti pasirinkimai">
          {quickChoices.map(choice => (
            <button type="button" key={choice.service} disabled={busy}
              aria-pressed={result?.service === choice.service}
              onClick={() => startConsultation(choice.message, choice.service)}>
              {choice.label}
            </button>
          ))}
          <button type="button" disabled={busy} aria-pressed={result?.catalog ?? false}
            onClick={() => startConsultation("Visos kainos")}>
            Visos kainos
          </button>
        </div>
        <form onSubmit={recommend}>
          <textarea ref={input} id="consultant-message" value={text} onChange={event => setText(event.target.value)}
            aria-label="Jūsų klausimas" disabled={busy} maxLength={500} required rows={2}
            placeholder={latestMessage ? "Užduokite kitą klausimą…" : "Pvz., turiu saloną. Kaip klientai galėtų užsirašyti?"} />
          <div className="consultant-actions">
            <button className="button button-primary" disabled={busy || !text.trim()}>
              {busy ? "Ieškome sprendimo…" : latestMessage ? "Tęsti pokalbį" : "Klausti konsultanto"}
            </button>
            {result && <button type="button" className="offers-link" disabled={busy} onClick={() => {
              setResult(undefined);
              setText("");
              input.current?.focus();
            }}>Pradėti iš naujo</button>}
          </div>
        </form>
        <div ref={answer} className="consultant-result">
          <div className="consultant-status" role="status">
            {busy ? "Ieškome sprendimo…" : service ? `Pasiūlymas: ${webServices[service].name}` : catalog ? "Rodomas paslaugų kainynas" : ""}
          </div>
          {!catalog && Boolean(result?.turns.length) && (
            <details className="consultant-transcript" open>
              <summary>Pokalbis</summary>
              <ol aria-label="Pokalbio žinutės">
                {result?.turns.map((turn, index) => (
                  <li key={index}>
                    <p className="consultant-visitor-message"><strong>Jūs</strong>{turn.question}</p>
                    <p className="consultant-ai-message" ref={index === result.turns.length - 1 ? latestReply : undefined} aria-live={index === result.turns.length - 1 ? "polite" : "off"}>
                      <strong>„Stilloak Web“ konsultantas</strong>{turn.reply}
                    </p>
                  </li>
                ))}
              </ol>
            </details>
          )}
          {result?.aiUnavailable && (
            <p className="consultant-fallback" role="status">
              {service ? "AI atsakymas šiuo metu nepasiekiamas. Galite tęsti su žemiau pateiktu pasiūlymu."
                : "AI atsakymas šiuo metu nepasiekiamas. Galite pasirinkti paslaugą iš kainyno arba pabandyti dar kartą."}
            </p>
          )}
          {result?.catalog ? (
            <>
              <h3>Paslaugos ir kainos</h3>
              <dl className="consultant-prices">
                {webServiceOptions.map(id => (
                  <div key={id}>
                    <dt><button type="button" className="offers-link" onClick={() => {
                      setResult({ service: id, catalog: false, messages: [], requirements: [], turns: [] });
                    }}>{webServices[id].name}</button></dt>
                    <dd>{getPriceLabel(id, "start")}</dd>
                  </div>
                ))}
              </dl>
              <p>Tikslią projekto kainą pateikiame įvertinę darbų apimtį.</p>
            </>
          ) : service && result ? (
            <>
              <h3>{webServices[service].name} · {getPriceLabel(service, result.scope ?? "start")}</h3>
              {result.industry && <p><strong>{result.industry.label}.</strong> {result.industry.description}</p>}
              <p>{webServices[service].description}</p>
              {service === "website" && (
                <fieldset className="consultant-scope" disabled={busy}>
                  <legend>Kiek puslapių reikėtų?</legend>
                  {websiteScopeOptions.map(scope => (
                    <label key={scope}>
                      <input type="radio" name="consultant-scope" checked={(result.scope ?? "start") === scope}
                        onChange={() => setResult({ ...result, scope })} />
                      <span>{websiteScopes[scope].name}</span>
                      <strong>{getPriceLabel(service, scope)}</strong>
                    </label>
                  ))}
                </fieldset>
              )}
              <p>{serviceDetails[service]}</p>
              <fieldset className="consultant-requirements" disabled={busy}>
                <legend>{serviceRequirements[service].question}</legend>
                <div className="consultant-choices">
                  {serviceRequirements[service].options.map(option => (
                    <button type="button" key={option} aria-pressed={result.requirements.includes(option)}
                      onClick={() => setResult({
                        ...result,
                        requirements: result.requirements.includes(option)
                          ? result.requirements.filter(item => item !== option)
                          : [...result.requirements, option]
                      })}>{option}</button>
                  ))}
                </div>
              </fieldset>
              {service === "booking" && (!result.industry || result.industry.id === "beauty") && (
                <a className="offers-link" href="#portfolio" onClick={() => {
                  if (panel.current) panel.current.open = false;
                }}>Žiūrėti „Studio Mademoiselle“</a>
              )}
              {service !== "maintenance" && (
                <ConsultantProjectPlan service={service} scope={result.scope ?? "start"}
                  budget={result.budget} deadline={result.deadline} disabled={busy}
                  onScope={scope => setResult({ ...result, scope })}
                  onBudget={budget => setResult({ ...result, budget })}
                  onDeadline={deadline => setResult({ ...result, deadline })} />
              )}
              <div className="consultant-actions consultant-request">
                <button type="button" className="button button-primary" disabled={busy} onClick={() => selectService(service, result)}>
                  Pildyti užklausą <ArrowRight size={16} aria-hidden="true" />
                </button>
                <button type="button" className="offers-link" disabled={busy} onClick={() => input.current?.focus()}>Papildyti klausimą</button>
              </div>
            </>
          ) : result && !busy && !result.turns.length && !result.aiUnavailable ? <p role="status">Parašykite, kuo užsiimate ir ką klientai turėtų galėti padaryti jūsų svetainėje.</p> : null}
        </div>
      </details>
    </section>
  );
}
