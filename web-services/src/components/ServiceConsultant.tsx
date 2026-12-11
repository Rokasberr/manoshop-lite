import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowRight, Calculator, ChevronDown, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { getPriceLabel, webServices, webServiceOptions, type ServiceSelection, type WebService } from "../data/webServices";
import { findProjectBudget, getConsultation, serviceDetails, serviceRequirements, type Recommendation } from "../data/consultation";
import { formatEuro, getBudgetRange } from "../data/pricing";
import { getProjectQuestionFallback, projectQuestions, type ProjectQuestion } from "../data/projectQuestions";
import stilloakLogo from "../assets/stilloak-logo.svg";
import ConsultantProjectPlan from "./ConsultantProjectPlan";
import "./service-consultant.css";

const quickChoices = [
  { service: "refresh", label: "Atnaujinimas", message: "Domina esamos svetainės atnaujinimas." },
  { service: "website", label: "Svetainė", message: "Domina verslo svetainės kūrimas." },
  { service: "booking", label: "Rezervacijos", message: "Domina vizitų rezervacija internetu." },
  { service: "shop", label: "El. parduotuvė", message: "Domina elektroninės parduotuvės kūrimas." }
] as const;

type ChatTurn = { question: string; reply: string; fallback?: boolean };

type ConsultationResult = Recommendation & {
  messages: string[];
  requirements: string[];
  budget?: number;
  deadline?: string;
  maintenance?: boolean;
  focusCalculator?: boolean;
  turns: ChatTurn[];
  aiUnavailable?: boolean;
};

export default function ServiceConsultant({ onSelect }: { onSelect: (selection: ServiceSelection) => void }) {
  const panel = useRef<HTMLDetailsElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const latestReply = useRef<HTMLParagraphElement>(null);
  const transcript = useRef<HTMLDetailsElement>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<ConsultationResult>();
  const [busy, setBusy] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<ProjectQuestion>();
  const service = result?.service;
  const ServiceIcon = service ? webServices[service].icon : undefined;
  const catalog = result?.catalog ?? false;
  const latestMessage = result?.messages.at(-1);
  const latestTurn = result?.turns.at(-1);
  const focusCalculator = result?.focusCalculator;

  useEffect(() => {
    if (latestTurn && transcript.current) transcript.current.open = true;
  }, [latestTurn]);

  useEffect(() => {
    const area = scrollArea.current;
    const calculator = focusCalculator ? area?.querySelector("#consultant-calculator") : null;
    const target = calculator ?? latestReply.current ?? answer.current;
    if (!area || !target) return;
    if (latestMessage || service || catalog) {
      area.scrollTop += target.getBoundingClientRect().top - area.getBoundingClientRect().top - 14;
    } else {
      area.scrollTop = 0;
    }
  }, [latestMessage, service, catalog, latestTurn, focusCalculator]);

  function handlePanelKey(event: KeyboardEvent<HTMLDetailsElement>) {
    if (event.key !== "Escape" || !panel.current?.open) return;
    panel.current.open = false;
    panel.current.querySelector("summary")?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void recommend(text);
  }

  async function recommend(question: string, shortcut?: ProjectQuestion) {
    const message = question.trim();
    const keepProject = Boolean(shortcut);
    if (!message || busy) return;

    const recommendation = keepProject && result ? result : getConsultation(message, result);
    const previousMessages = result?.messages ?? [];
    const messages = keepProject ? previousMessages : [...previousMessages, message].slice(-3);
    const sameService = recommendation.service === result?.service;
    const consultation: ConsultationResult = {
      ...recommendation,
      messages,
      scope: recommendation.scope ?? (sameService ? result?.scope : undefined),
      requirements: sameService ? result?.requirements ?? [] : [],
      budget: findProjectBudget(message) ?? result?.budget,
      deadline: result?.deadline,
      maintenance: result?.maintenance,
      focusCalculator: false,
      turns: result?.turns ?? [],
      aiUnavailable: false
    };
    if (!keepProject) setText("");
    setResult(consultation);
    if (consultation.catalog) return;

    setBusy(true);
    setPendingQuestion(shortcut);
    try {
      const history = consultation.turns.flatMap(turn => [
        { role: "user", content: turn.question },
        { role: "assistant", content: turn.reply }
      ]);
      const response = await fetch("/api/recommend-service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: message,
          history,
          project: {
            service: consultation.service,
            scope: consultation.service === "website" ? consultation.scope ?? "start" : undefined,
            industry: consultation.industry?.label,
            requirements: consultation.requirements.length ? consultation.requirements : undefined,
            budget: consultation.budget,
            deadline: consultation.deadline,
            maintenance: consultation.service !== "maintenance" && Boolean(consultation.maintenance)
          }
        }),
        signal: AbortSignal.timeout(11_500)
      });
      if (!response.ok) throw new Error("Consultant unavailable");
      const data = await response.json();
      if (typeof data?.reply !== "string" || !data.reply.trim()) throw new Error("Consultant returned an empty reply");
      const aiService = webServiceOptions.find(id => id === data.service);
      // A quote the visitor has already customized stays selected during follow-up questions.
      const service = keepProject || result?.scope || result?.requirements.length
        ? consultation.service ?? aiService
        : aiService ?? consultation.service;
      setResult({
        ...consultation,
        service,
        scope: service === consultation.service ? consultation.scope : undefined,
        requirements: service === consultation.service ? consultation.requirements : [],
        turns: [...consultation.turns, { question: shortcut?.label ?? message, reply: data.reply }].slice(-3)
      });
    } catch {
      if (shortcut && consultation.service) {
        const reply = getProjectQuestionFallback(shortcut, { ...consultation, service: consultation.service });
        const turn = { question: shortcut.label, reply, fallback: true };
        setResult({ ...consultation, turns: [...consultation.turns, turn].slice(-3) });
      } else {
        setResult({ ...consultation, aiUnavailable: true });
      }
    } finally {
      setPendingQuestion(undefined);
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

  function openCalculator() {
    if (result?.service) {
      const area = scrollArea.current;
      const calculator = area?.querySelector("#consultant-calculator");
      if (area && calculator) {
        area.scrollTop += calculator.getBoundingClientRect().top - area.getBoundingClientRect().top - 14;
      }
    } else {
      setResult({
        service: "website", catalog: false, messages: result?.messages ?? [],
        requirements: [], turns: result?.turns ?? [], focusCalculator: true
      });
    }
  }

  function selectService(selection: WebService, consultation: ConsultationResult) {
    const budget = selection !== "maintenance" ? consultation.budget : undefined;
    const deadline = selection !== "maintenance" ? consultation.deadline : undefined;
    const details = [
      consultation.requirements.length > 0 && `Papildomi poreikiai – ${consultation.requirements.join(", ")}.`,
      budget !== undefined && `Didžiausias projekto biudžetas – ${formatEuro(budget)}.`,
      deadline && `Pageidaujamas paleidimas – ${deadline}.`
    ].filter(Boolean);
    const message = [...consultation.messages, ...details].join("\n\n") ||
      `Pasirinkta paslauga – ${webServices[selection].name}.`;
    if (panel.current) panel.current.open = false;
    onSelect({
      service: selection, scope: consultation.scope, industry: consultation.industry?.label,
      budget: budget === undefined ? undefined : getBudgetRange(budget),
      maintenance: selection !== "maintenance" && Boolean(consultation.maintenance), message
    });
  }

  return (
    <section className="section service-consultant" aria-labelledby="consultant-title">
      <details ref={panel} className="consultant-panel" onKeyDown={handlePanelKey}>
        <summary id="consultant-title" className="consultant-header">
          <span className="consultant-launch-icon"><MessageCircle size={19} aria-hidden="true" /></span>
          <img className="consultant-brand" src={stilloakLogo} alt="" width={42} height={42} />
          <span className="consultant-header-text">
            <strong>AI konsultantas</strong>
            <span className="consultant-brand-name">Stilloak Web</span>
          </span>
          <span className="consultant-close"><X size={20} aria-hidden="true" /></span>
        </summary>
        <div className="consultant-layout">
          <div className="consultant-scroll" ref={scrollArea}>
            {!result && (
              <div className="consultant-welcome">
                <h3>Kokios svetainės jums reikia?</h3>
                <p>Papasakokite apie savo veiklą. Pasiūlysiu tinkamas funkcijas ir parodysiu pradines kainas.</p>
              </div>
            )}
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
              <button type="button" disabled={busy} className="consultant-calc-shortcut" onClick={openCalculator}>
                <Calculator size={15} aria-hidden="true" /> Skaičiuoklė
              </button>
            </div>
            <div ref={answer} className="consultant-result">
              <div className="consultant-status" role="status">
                {busy ? "Ieškome sprendimo…" : service ? `Pasiūlymas: ${webServices[service].name}` : catalog ? "Rodomas paslaugų kainynas" : ""}
              </div>
              {!catalog && Boolean(result?.turns.length) && (
                <details ref={transcript} className="consultant-transcript" open>
                  <summary>Pokalbis <ChevronDown size={16} aria-hidden="true" /></summary>
                  <ol aria-label="Pokalbio žinutės">
                    {result?.turns.map((turn, index) => (
                      <li key={index}>
                        <p className="consultant-visitor-message"><strong>Jūs</strong>{turn.question}</p>
                        <p className="consultant-ai-message" ref={index === result.turns.length - 1 ? latestReply : undefined} aria-live={index === result.turns.length - 1 ? "polite" : "off"}>
                          <strong>{turn.fallback ? "„Stilloak Web“ gairės" : "„Stilloak Web“ konsultantas"}</strong>{turn.reply}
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
                <div className="consultant-card">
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
                </div>
              ) : service && result ? (
                <div className="consultant-card">
                  <div className="consultant-card-heading">
                    <span className="consultant-service-icon">{ServiceIcon && <ServiceIcon size={20} aria-hidden="true" />}</span>
                    <h3>{webServices[service].name}</h3>
                  </div>
                  {result.industry && <p><strong>{result.industry.label}.</strong> {result.industry.description}</p>}
                  <p>{webServices[service].description}</p>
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
                  <ConsultantProjectPlan service={service} scope={result.scope ?? "start"}
                    budget={result.budget} deadline={result.deadline} disabled={busy} maintenance={Boolean(result.maintenance)}
                    onService={selection => setResult({
                      ...result, service: selection, scope: undefined, requirements: [], focusCalculator: true
                    })}
                    onScope={scope => setResult({ ...result, scope })}
                    onBudget={budget => setResult({ ...result, budget })}
                    onDeadline={deadline => setResult({ ...result, deadline })}
                    onMaintenance={maintenance => setResult({ ...result, maintenance })} />
                  <div className="consultant-project-questions">
                    <p id="consultant-project-questions">Klauskite apie savo projektą</p>
                    <div className="consultant-choices" role="group" aria-labelledby="consultant-project-questions">
                      {projectQuestions.map(question => (
                        <button key={question.id} type="button" disabled={busy} aria-busy={pendingQuestion?.id === question.id}
                          onClick={() => void recommend(question.text, question)}>
                          {pendingQuestion?.id === question.id ? "Ruošiamas atsakymas…" : question.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="consultant-actions consultant-request">
                    <button type="button" className="button button-primary" disabled={busy} onClick={() => selectService(service, result)}>
                      Pildyti užklausą <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    <button type="button" className="offers-link" disabled={busy} onClick={() => input.current?.focus()}>Papildyti klausimą</button>
                  </div>
                </div>
              ) : result && !busy && !result.turns.length && !result.aiUnavailable ? <p role="status">Parašykite, kuo užsiimate ir ką klientai turėtų galėti padaryti jūsų svetainėje.</p> : null}
            </div>
          </div>
          <form className="consultant-composer" onSubmit={handleSubmit}>
            <textarea ref={input} id="consultant-message" value={text} onChange={event => setText(event.target.value)}
              aria-label="Jūsų klausimas" disabled={busy} maxLength={500} required rows={2}
              placeholder={latestMessage ? "Užduokite kitą klausimą…" : "Pvz., turiu saloną. Kaip klientai galėtų užsirašyti?"} />
            <div className="consultant-actions">
              <button className="button button-primary consultant-send" disabled={busy || !text.trim()}>
                {busy ? "Ieškome sprendimo…" : latestMessage ? "Tęsti pokalbį" : "Klausti konsultanto"}
                <Send size={15} aria-hidden="true" />
              </button>
              {result && <button type="button" className="offers-link" disabled={busy} onClick={() => {
                setResult(undefined);
                setText("");
                input.current?.focus();
              }}><RotateCcw size={14} aria-hidden="true" /> Pradėti iš naujo</button>}
            </div>
          </form>
        </div>
      </details>
    </section>
  );
}
