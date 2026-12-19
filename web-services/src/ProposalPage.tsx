import { contactEmail } from "./data/contact";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  CalendarDays,
  CreditCard,
  Download,
  ExternalLink,
  FileCheck2,
  FolderOpen,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Circle,
  Clock3,
  MessageSquare,
  ThumbsUp,
  RotateCcw,
} from "lucide-react";
import "./styles/proposal.css";

type InvoiceInfo = { number: string; status: string; sentAt: string | null; downloadPath: string } | null;

type PublicProposal = {
  requestNumber: string;
  customer: { name: string; company: string; billingName: string; companyCode: string; vatCode: string; billingAddress: string };
  package: { id: string; name: string };
  paymentPlan: "full" | "split";
  paymentOptions: { default: "full"; splitPercent: number };
  proposal: {
    price: number | null;
    summary: string;
    scope: string;
    terms: string;
    status: string;
    sentAt: string | null;
    viewedAt: string | null;
    acceptedAt: string | null;
    acceptedName: string;
    expiresAt: string | null;
    termsVersion: string;
  };
  deposit: {
    percent: number;
    amount: number | null;
    status: string;
    paidAt: string | null;
    paymentMethod: string;
    invoice: InvoiceInfo;
  };
  finalPayment: { amount: number | null; status: string; requestedAt: string | null; paidAt: string | null; paymentMethod: string; invoice: InvoiceInfo };
  paymentsFullyPaid: boolean;
  project: {
    stage: string;
    dueDate: string | null;
    liveUrl: string;
    warrantyEndsAt: string | null;
    carePlan: string;
    revisions: {
      limit: number;
      used: number;
      rounds: Array<{ number: number; startedAt: string | null; note: string }>;
    };
    files: Array<{ label: string; url: string }>;
    tasks: Array<{
      id: string;
      title: string;
      status: "pending" | "in_progress" | "completed";
      plannedDate: string | null;
      reviewUrl: string;
      completedAt: string | null;
      clientDecision: "none" | "approved" | "changes_requested";
      clientDecisionAt: string | null;
      clientComments: Array<{ message: string; createdAt: string }>;
    }>;
  };
  contact: { email: string; phone: string };
};

type ProposalPageProps = {
  token: string;
};

const apiBaseUrl = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const formatCurrency = (value: number | null) =>
  value == null
    ? "—"
    : new Intl.NumberFormat("lt-LT", { style: "currency", currency: "EUR" }).format(value);

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleDateString("lt-LT") : "—";

const projectStageLabels: Record<string, string> = {
  awaiting_deposit: "Laukiama pirmo mokėjimo",
  in_progress: "Darbai vykdomi",
  client_review: "Laukiama jūsų peržiūros",
  awaiting_final_payment: "Laukiama galutinio apmokėjimo",
  completed: "Projektas užbaigtas",
};

const paymentStatusLabels: Record<string, string> = {
  not_requested: "Dar neprašytas",
  requested: "Laukiama apmokėjimo",
  pending: "Tvirtinamas",
  paid: "Apmokėta",
  failed: "Nepavyko",
  refunded: "Grąžinta",
};

const paymentMethodLabels: Record<string, string> = {
  stripe: "Kortele per Stripe",
  bank_transfer: "Banko pavedimu",
};

const projectTaskStatusLabels = {
  pending: "Laukia",
  in_progress: "Vykdoma",
  completed: "Atlikta",
};

function ProposalPage({ token }: ProposalPageProps) {
  const [proposal, setProposal] = useState<PublicProposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acceptedName, setAcceptedName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [billingCompany, setBillingCompany] = useState("");
  const [companyCode, setCompanyCode] = useState("");
  const [vatCode, setVatCode] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Lietuva");
  const [paymentPlan, setPaymentPlan] = useState<"full" | "split">("full");
  const [accepting, setAccepting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [taskMessages, setTaskMessages] = useState<Record<string, string>>({});
  const [submittingTaskId, setSubmittingTaskId] = useState("");

  const endpoint = useMemo(
    () => (apiBaseUrl ? `${apiBaseUrl}/web-service-requests/proposal/${token}` : ""),
    [token]
  );

  const submitTaskFeedback = async (taskId: string, action: "comment" | "approved" | "changes_requested") => {
    if (!endpoint || submittingTaskId) return;
    const message = (taskMessages[taskId] || "").trim();
    if ((action === "comment" || action === "changes_requested") && message.length < 2) {
      setError("Prieš siunčiant įrašykite pastabą.");
      return;
    }
    try {
      setSubmittingTaskId(taskId);
      setError("");
      const response = await fetch(`${endpoint}/tasks/${taskId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, message }),
      });
      const data = await response.json().catch(() => ({})) as PublicProposal & { message?: string };
      if (!response.ok) throw new Error(data.message || "Nepavyko išsaugoti pastabos.");
      setProposal(data);
      setTaskMessages((current) => ({ ...current, [taskId]: "" }));
      setPaymentMessage(action === "approved" ? "Darbas patvirtintas. Ačiū!" : action === "changes_requested" ? "Pataisymų prašymas išsiųstas." : "Pastaba išsiųsta.");
    } catch (feedbackError) {
      setError(feedbackError instanceof Error ? feedbackError.message : "Nepavyko išsaugoti pastabos.");
    } finally {
      setSubmittingTaskId("");
    }
  };

  useEffect(() => {
    document.title = "Kliento projektas | TILVOMA";

    const load = async () => {
      if (!endpoint) {
        setError("Pasiūlymo sistema šiuo metu nepasiekiama.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const params = new URLSearchParams(window.location.search);
        const payment = params.get("payment");
        const sessionId = params.get("session_id");

        if ((payment === "success" || payment === "final-success") && sessionId) {
          const confirmPath = payment === "final-success" ? "final-payment/confirm" : "deposit/confirm";
          const confirmResponse = await fetch(`${endpoint}/${confirmPath}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId }),
          });

          if (confirmResponse.ok) {
            const confirmed = (await confirmResponse.json()) as PublicProposal;
            setProposal(confirmed);
            setAcceptedName(confirmed.proposal.acceptedName || confirmed.customer.name || "");
            setBillingCompany(confirmed.customer.company || "");
            setCompanyCode(confirmed.customer.companyCode || "");
            setVatCode(confirmed.customer.vatCode || "");
            setPaymentPlan(confirmed.paymentPlan || "full");
            setPaymentMessage(payment === "final-success"
              ? (confirmed.finalPayment.status === "paid" ? "Galutinis mokėjimas sėkmingai gautas. Ačiū!" : "Stripe mokėjimas dar tvirtinamas.")
              : (confirmed.deposit.status === "paid" ? (confirmed.paymentPlan === "full" ? "Visa projekto suma sėkmingai gauta. Ačiū!" : "Avansas sėkmingai gautas. Susisieksime dėl projekto starto.") : "Stripe mokėjimas dar tvirtinamas."));
            return;
          }
        }

        if (payment === "cancel" || payment === "final-cancel") {
          setPaymentMessage("Apmokėjimas atšauktas. Galite pabandyti dar kartą.");
        }

        const response = await fetch(endpoint);
        const data = (await response.json().catch(() => ({}))) as PublicProposal & { message?: string };
        if (!response.ok) throw new Error(data.message || "Pasiūlymo nepavyko užkrauti.");

        setProposal(data);
        setAcceptedName(data.proposal.acceptedName || data.customer.name || "");
        setBillingCompany(data.customer.company || "");
        setCompanyCode(data.customer.companyCode || "");
        setVatCode(data.customer.vatCode || "");
        setPaymentPlan(data.paymentPlan || "full");
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Pasiūlymo nepavyko užkrauti.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [endpoint]);

  const acceptProposal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!endpoint || !proposal) return;

    try {
      setAccepting(true);
      setError("");
      const response = await fetch(`${endpoint}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(proposal.proposal.status === "accepted" ? {
          step: "billing",
          billingName: billingCompany.trim() || [firstName.trim(), lastName.trim()].join(" "),
          companyCode: companyCode.trim(),
          vatCode: vatCode.trim(),
          billingAddress: [
            [streetAddress.trim(), apartment.trim()].filter(Boolean).join(", "),
            [postalCode.trim(), city.trim()].filter(Boolean).join(" "),
            country.trim(),
          ].filter(Boolean).join(", "),
        } : {
          acceptedName: acceptedName.trim(),
          acceptedTerms,
          paymentPlan,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as PublicProposal & { message?: string };
      if (!response.ok) throw new Error(data.message || "Pasiūlymo patvirtinti nepavyko.");
      setProposal(data);
    } catch (acceptError) {
      setError(acceptError instanceof Error ? acceptError.message : "Pasiūlymo patvirtinti nepavyko.");
    } finally {
      setAccepting(false);
    }
  };

  const startDepositPayment = async () => {
    if (!endpoint || !proposal) return;

    try {
      setPaying(true);
      setError("");
      const response = await fetch(`${endpoint}/deposit`, { method: "POST" });
      const data = (await response.json().catch(() => ({}))) as {
        url?: string;
        alreadyPaid?: boolean;
        proposal?: PublicProposal;
        message?: string;
      };
      if (!response.ok) throw new Error(data.message || "Nepavyko atidaryti mokėjimo.");
      if (data.alreadyPaid && data.proposal) {
        setProposal(data.proposal);
        setPaymentMessage(proposal.paymentPlan === "full" ? "Visa projekto suma jau apmokėta." : "Avansas jau apmokėtas.");
        return;
      }
      if (!data.url) throw new Error("Stripe apmokėjimo nuoroda negauta.");
      window.location.assign(data.url);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Nepavyko atidaryti apmokėjimo.");
    } finally {
      setPaying(false);
    }
  };

  const startFinalPayment = async () => {
    if (!endpoint || !proposal) return;
    try {
      setPaying(true);
      setError("");
      const response = await fetch(`${endpoint}/final-payment`, { method: "POST" });
      const data = await response.json().catch(() => ({})) as { url?: string; alreadyPaid?: boolean; proposal?: PublicProposal; message?: string };
      if (!response.ok) throw new Error(data.message || "Nepavyko atidaryti galutinio apmokėjimo.");
      if (data.alreadyPaid && data.proposal) { setProposal(data.proposal); setPaymentMessage("Projektas jau apmokėtas pilnai."); return; }
      if (!data.url) throw new Error("Stripe apmokėjimo nuoroda negauta.");
      window.location.assign(data.url);
    } catch (paymentError) {
      setError(paymentError instanceof Error ? paymentError.message : "Nepavyko atidaryti apmokėjimo.");
    } finally { setPaying(false); }
  };

  if (loading) {
    return (
      <main className="proposal-shell proposal-centered">
        <Loader2 className="proposal-spinner" size={32} aria-hidden="true" />
        <p>Kraunamas pasiūlymas...</p>
      </main>
    );
  }

  if (error && !proposal) {
    return (
      <main className="proposal-shell proposal-centered">
        <div className="proposal-card proposal-error-card">
          <h1>Pasiūlymo atidaryti nepavyko</h1>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  if (!proposal) return null;

  const isExpired = proposal.proposal.status === "expired";
  const isAccepted = proposal.proposal.status === "accepted";
  const isPaid = proposal.deposit.status === "paid";
  const isFullPayment = proposal.paymentPlan === "full";
  const finalRequested = ["requested", "pending", "paid"].includes(proposal.finalPayment?.status);
  const finalPaid = proposal.finalPayment?.status === "paid";
  const projectTasks = proposal.project?.tasks || [];
  const completedTaskCount = projectTasks.filter((task) => task.status === "completed").length;
  const projectProgress = projectTasks.length ? Math.round((completedTaskCount / projectTasks.length) * 100) : 0;
  const revisionLimit = proposal.project?.revisions?.limit ?? 2;
  const revisionsUsed = proposal.project?.revisions?.used || 0;
  const revisionsRemaining = Math.max(revisionLimit - revisionsUsed, 0);

  return (
    <main className="proposal-shell">
      <header className="proposal-header">
        <a href="/" className="proposal-wordmark" aria-label="TILVOMA pradžia">
          <img src="/tilvoma-mark.svg" width="32" height="32" alt="" /><strong>TILVOMA</strong>
        </a>
        <span className="proposal-secure"><ShieldCheck size={16} /> Privati kliento nuoroda</span>
      </header>

      <section className="proposal-hero proposal-card">
        <p className="proposal-eyebrow">{isAccepted ? "Kliento projektas" : "Komercinis pasiūlymas"} · {proposal.requestNumber}</p>
        <h1>{proposal.package.name}</h1>
        <p className="proposal-lead">
          {isAccepted
            ? `${proposal.customer.company || proposal.customer.name}, čia rasite visą aktualią projekto informaciją vienoje vietoje.`
            : `${proposal.customer.company || proposal.customer.name}, paruošėme projekto apimtį, kainą ir starto sąlygas vienoje vietoje.`}
        </p>

        <div className="proposal-metrics">
          <div><span>Projekto kaina</span><strong>{formatCurrency(proposal.proposal.price)}</strong></div>
          <div><span>Mokėjimas</span><strong>{isFullPayment ? `Visa suma · ${formatCurrency(proposal.deposit.amount)}` : `${proposal.deposit.percent}% avansas · ${formatCurrency(proposal.deposit.amount)}`}</strong></div>
          <div><span>{isAccepted ? "Projekto terminas" : "Galioja iki"}</span><strong>{formatDate(isAccepted ? proposal.project?.dueDate : proposal.proposal.expiresAt)}</strong></div>
        </div>
      </section>

      {isAccepted ? (
        <section className="project-portal" aria-label="Projekto informacija">
          <div className="proposal-card project-status-card">
            <div className="proposal-section-title"><CheckCircle2 size={22} /><h2>Projekto būsena</h2></div>
            <div className="project-stage"><span className="project-stage-dot" />{projectStageLabels[proposal.project?.stage] || "Projektas vykdomas"}</div>
            <div className="project-meta-row"><CalendarDays size={18} /><span>Numatytas terminas</span><strong>{formatDate(proposal.project?.dueDate)}</strong></div>
            {proposal.project?.liveUrl ? <a className="proposal-secondary-button" href={proposal.project.liveUrl} target="_blank" rel="noreferrer"><ExternalLink size={18} /> Atidaryti svetainę</a> : null}
          </div>

          <div className="proposal-card project-section-wide">
            <div className="project-tasks-heading">
              <div className="proposal-section-title"><Clock3 size={22} /><h2>Darbų eiga</h2></div>
              {projectTasks.length ? <strong>{projectProgress}%</strong> : null}
            </div>
            {projectTasks.length ? <>
              <div className="project-progress" role="progressbar" aria-label="Atliktų projekto darbų progresas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={projectProgress}>
                <span style={{ width: `${projectProgress}%` }} />
              </div>
              <p className="project-progress-copy">Atlikta {completedTaskCount} iš {projectTasks.length} darbų</p>
              <div className="project-task-list">
                {projectTasks.map((task, index) => (
                  <article className={`project-task is-${task.status}`} key={task.id || `${task.title}-${index}`}>
                    {task.status === "completed" ? <CheckCircle2 size={20} /> : task.status === "in_progress" ? <Clock3 size={20} /> : <Circle size={20} />}
                    <span>{task.title}</span>
                    <small>{projectTaskStatusLabels[task.status]}</small>
                    <div className="project-task-meta">
                      {task.plannedDate ? <span><CalendarDays size={15} /> Planuojama {formatDate(task.plannedDate)}</span> : null}
                      {task.completedAt ? <span><CheckCircle2 size={15} /> Atlikta {formatDate(task.completedAt)}</span> : null}
                    </div>
                    {task.reviewUrl ? <a className="project-task-review-link" href={task.reviewUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Peržiūrėti rezultatą</a> : null}
                    {task.clientDecision !== "none" ? <div className={`project-client-decision is-${task.clientDecision}`}>{task.clientDecision === "approved" ? <><ThumbsUp size={16} /> Jūs patvirtinote</> : <><RotateCcw size={16} /> Paprašėte pataisymų</>}</div> : null}
                    {task.clientComments?.length ? <div className="project-client-comments">{task.clientComments.map((comment, commentIndex) => <p key={`${task.id}-comment-${commentIndex}`}><MessageSquare size={15} /><span>{comment.message}<small>{formatDate(comment.createdAt)}</small></span></p>)}</div> : null}
                    <div className="project-task-feedback">
                      <label htmlFor={`task-comment-${task.id}`}>Jūsų pastaba</label>
                      <textarea id={`task-comment-${task.id}`} maxLength={1000} placeholder="Parašykite pastabą arba norimą pataisymą..." value={taskMessages[task.id] || ""} onChange={(event) => setTaskMessages((current) => ({ ...current, [task.id]: event.target.value }))} />
                      <div>
                        <button type="button" disabled={submittingTaskId === task.id} onClick={() => submitTaskFeedback(task.id, "comment")}><MessageSquare size={16} /> Siųsti pastabą</button>
                        <button type="button" disabled={submittingTaskId === task.id} onClick={() => submitTaskFeedback(task.id, "changes_requested")}><RotateCcw size={16} /> Reikia pataisymų</button>
                        <button type="button" className="is-approve" disabled={submittingTaskId === task.id} onClick={() => submitTaskFeedback(task.id, "approved")}><ThumbsUp size={16} /> Patvirtinti</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </> : <p className="project-empty">Darbų planas bus parodytas čia, kai tik projektas bus pradėtas.</p>}
          </div>

          <div className="proposal-card project-section-wide">
            <div className="proposal-section-title"><CreditCard size={22} /><h2>Apmokėjimai</h2></div>
            <div className="project-payment-list">
              {[
                { key: "deposit", label: isFullPayment ? "Pilnas mokėjimas" : "Avansas", amount: proposal.deposit.amount, status: proposal.deposit.status, paidAt: proposal.deposit.paidAt, method: proposal.deposit.paymentMethod, invoice: proposal.deposit.invoice },
                ...(isFullPayment ? [] : [{ key: "final", label: "Likusi dalis", amount: proposal.finalPayment.amount, status: proposal.finalPayment.status, paidAt: proposal.finalPayment.paidAt, method: proposal.finalPayment.paymentMethod, invoice: proposal.finalPayment.invoice }]),
              ].map((payment) => (
                <article className="project-payment" key={payment.key}>
                  <div><span>{payment.label}</span><strong>{formatCurrency(payment.amount)}</strong></div>
                  <div><span className={`project-payment-status ${payment.status === "paid" ? "is-paid" : ""}`}>{paymentStatusLabels[payment.status] || payment.status}</span><small>{payment.paidAt ? `${formatDate(payment.paidAt)} · ${paymentMethodLabels[payment.method] || payment.method}` : ""}</small></div>
                  {payment.invoice ? <a className="project-download" href={`${endpoint}/${payment.invoice.downloadPath}`}><Download size={17} /> PDF sąskaita{payment.invoice.number ? ` · ${payment.invoice.number}` : ""}</a> : <span className="project-muted">Sąskaita atsiras gavus mokėjimą</span>}
                </article>
              ))}
            </div>
          </div>

          <div className="proposal-card project-section-wide project-revisions-card">
            <div className="proposal-section-title"><RotateCcw size={22} /><h2>Korekcijų etapai</h2></div>
            <div className="project-revisions-summary">
              <div><span>Panaudota</span><strong>{revisionsUsed} iš {revisionLimit}</strong></div>
              <p>{revisionsRemaining > 0 ? `Liko ${revisionsRemaining} į kainą ${revisionsRemaining === 1 ? "įskaičiuotas etapas" : "įskaičiuoti etapai"}.` : "Į kainą įskaičiuotų korekcijų etapų limitas pasiektas. Papildomi pakeitimai derinami atskirai."}</p>
            </div>
            {proposal.project?.revisions?.rounds?.length ? <ol className="project-revision-list">{proposal.project.revisions.rounds.map((round) => <li key={`revision-${round.number}`}><strong>{round.number} etapas</strong><span>{formatDate(round.startedAt)}{round.note ? ` · ${round.note}` : ""}</span></li>)}</ol> : <p className="project-empty">Korekcijų etapų dar nepanaudota.</p>}
          </div>

          <div className="proposal-card">
            <div className="proposal-section-title"><FolderOpen size={22} /><h2>Perduoti failai</h2></div>
            {proposal.project?.files?.length ? <div className="project-file-list">{proposal.project.files.map((file, index) => file.url ? <a key={`${file.label}-${index}`} href={file.url} target="_blank" rel="noreferrer"><FolderOpen size={18} /><span>{file.label}</span><Download size={16} /></a> : <div key={`${file.label}-${index}`}><FileCheck2 size={18} /><span>{file.label}</span></div>)}</div> : <p className="project-empty">Failai bus pateikti čia, kai tik bus paruošti perdavimui.</p>}
          </div>

          <div className="proposal-card">
            <div className="proposal-section-title"><Mail size={22} /><h2>Kontaktas</h2></div>
            <p className="project-empty">Turite klausimų ar norite pateikti pastabą? Susisiekite tiesiogiai.</p>
            <div className="project-contact-list"><a href={`mailto:${proposal.contact?.email}`}><Mail size={18} />{proposal.contact?.email}</a><a href={`tel:${proposal.contact?.phone?.replace(/\s/g, "")}`}><Phone size={18} />{proposal.contact?.phone}</a></div>
          </div>
        </section>
      ) : null}

      <section className="proposal-grid">
        <div className="proposal-card">
          <div className="proposal-section-title"><FileCheck2 size={20} /><h2>Projekto santrauka</h2></div>
          <p className="proposal-copy">{proposal.proposal.summary}</p>
        </div>
        <div className="proposal-card">
          <h2>Darbų apimtis</h2>
          <p className="proposal-copy proposal-preline">{proposal.proposal.scope}</p>
        </div>
      </section>

      <section className="proposal-card">
        <h2>Sąlygos</h2>
        <p className="proposal-copy proposal-preline">{proposal.proposal.terms}</p>
        <p className="proposal-version">Sąlygų versija: {proposal.proposal.termsVersion}</p>
      </section>

      {paymentMessage ? <div className={`proposal-notice ${isPaid ? "proposal-success" : ""}`}>{paymentMessage}</div> : null}
      {error ? <div className="proposal-notice proposal-error">{error}</div> : null}

      {isExpired ? (
        <section className="proposal-card proposal-action-card">
          <h2>Pasiūlymo galiojimas baigėsi</h2>
          <p>Susisiekite su TILVOMA ir paruošime atnaujintą pasiūlymą.</p>
          <a className="proposal-secondary-button" href={`mailto:${contactEmail}`}>Susisiekti</a>
        </section>
      ) : isAccepted ? (
        <section className="proposal-card proposal-action-card">
          <div className="proposal-status-icon"><CheckCircle2 size={28} /></div>
          <h2>Pasiūlymas patvirtintas</h2>
          <p>
            Patvirtino {proposal.proposal.acceptedName || proposal.customer.name}
            {proposal.proposal.acceptedAt ? ` · ${new Date(proposal.proposal.acceptedAt).toLocaleString("lt-LT")}` : ""}.
          </p>

          {!isPaid && (!proposal.customer.billingName || !proposal.customer.billingAddress) ? (
            <form className="proposal-action-card" onSubmit={acceptProposal}>
              <h3>Sąskaitos duomenys prieš mokėjimą</h3>
              <p>Jei perkate kaip fizinis asmuo, įrašykite savo vardą, pavardę ir gyvenamosios vietos adresą. Jei perkate įmonės vardu, nurodykite įmonės rekvizitus ir registracijos adresą.</p>
              <div className="proposal-grid">
                <label className="proposal-label">
                  Vardas
                  <input autoComplete="given-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} pattern={String.raw`.*\S.*`} maxLength={90} required={!billingCompany.trim()} />
                </label>
                <label className="proposal-label">
                  Pavardė
                  <input autoComplete="family-name" value={lastName} onChange={(event) => setLastName(event.target.value)} pattern={String.raw`.*\S.*`} maxLength={90} required={!billingCompany.trim()} />
                </label>
              </div>
              <label className="proposal-label">
                Įmonės pavadinimas (jei perkate įmonės vardu)
                <input autoComplete="organization" value={billingCompany} onChange={(event) => setBillingCompany(event.target.value)} minLength={2} maxLength={200} />
              </label>
              <div className="proposal-grid">
                <label className="proposal-label">
                  Įmonės kodas (jei taikoma)
                  <input value={companyCode} onChange={(event) => setCompanyCode(event.target.value)} />
                </label>
                <label className="proposal-label">
                  PVM kodas (jei taikoma)
                  <input value={vatCode} onChange={(event) => setVatCode(event.target.value)} />
                </label>
              </div>
              <label className="proposal-label">
                Gatvė ir namo numeris
                <input autoComplete="address-line1" placeholder="Pvz., Laisvės al. 10" value={streetAddress} onChange={(event) => setStreetAddress(event.target.value)} pattern={String.raw`.*\S.*`} maxLength={100} required />
              </label>
              <label className="proposal-label">
                Buto ar patalpos numeris (jei yra)
                <input autoComplete="address-line2" placeholder="Pvz., 3" value={apartment} onChange={(event) => setApartment(event.target.value)} maxLength={25} />
              </label>
              <div className="proposal-grid">
                <label className="proposal-label">
                  Pašto kodas
                  <input autoComplete="postal-code" placeholder="Pvz., LT-44215" value={postalCode} onChange={(event) => setPostalCode(event.target.value)} pattern={String.raw`.*\S.*`} maxLength={20} required />
                </label>
                <label className="proposal-label">
                  Miestas ar gyvenvietė
                  <input autoComplete="address-level2" placeholder="Pvz., Kaunas" value={city} onChange={(event) => setCity(event.target.value)} pattern={String.raw`.*\S.*`} maxLength={70} required />
                </label>
              </div>
              <label className="proposal-label">
                Šalis
                <input autoComplete="country-name" value={country} onChange={(event) => setCountry(event.target.value)} pattern={String.raw`.*\S.*`} maxLength={75} required />
              </label>
              <button className="proposal-primary-button" type="submit" disabled={accepting}>
                {accepting ? "Išsaugoma..." : "Išsaugoti sąskaitos duomenis"}
              </button>
            </form>
          ) : isPaid ? (
            <>
              <div className="proposal-paid-box"><CheckCircle2 size={22} /><div><strong>{isFullPayment ? "Projektas apmokėtas pilnai" : "Avansas apmokėtas"}</strong><span>{formatCurrency(proposal.deposit.amount)}</span></div></div>
              {!isFullPayment && finalRequested ? (finalPaid ?
                <div className="proposal-paid-box"><CheckCircle2 size={22} /><div><strong>Projektas apmokėtas pilnai</strong><span>{formatCurrency(proposal.finalPayment.amount)}</span></div></div>
                : <button className="proposal-primary-button" type="button" disabled={paying} onClick={startFinalPayment}>{paying ? <Loader2 className="proposal-spinner" size={19} /> : <CreditCard size={19} />}{paying ? "Atidaromas Stripe..." : `Apmokėti likutį · ${formatCurrency(proposal.finalPayment.amount)}`}</button>) : null}
            </>
          ) : (
            <button className="proposal-primary-button" type="button" disabled={paying} onClick={startDepositPayment}>
              {paying ? <Loader2 className="proposal-spinner" size={19} /> : <CreditCard size={19} />}
              {paying
                ? "Atidaromas Stripe..."
                : isFullPayment ? `Apmokėti visą sumą · ${formatCurrency(proposal.deposit.amount)}` : `Apmokėti ${proposal.deposit.percent}% avansą · ${formatCurrency(proposal.deposit.amount)}`}
            </button>
          )}
        </section>
      ) : (
        <form className="proposal-card proposal-action-card" onSubmit={acceptProposal}>
          <h2>Patvirtinti pasiūlymą</h2>
          <p>Patvirtinimas užfiksuoja, kad sutinkate su aukščiau pateikta projekto apimtimi, kaina ir sąlygomis.</p>
          <fieldset className="proposal-payment-choice">
            <legend>Mokėjimo būdas</legend>
            <label className={`proposal-payment-option ${paymentPlan === "full" ? "is-selected" : ""}`}>
              <input type="radio" name="paymentPlan" value="full" checked={paymentPlan === "full"} onChange={() => setPaymentPlan("full")} />
              <span><strong>Visa suma iškart</strong><small>{formatCurrency(proposal.proposal.price)} · rekomenduojamas variantas</small></span>
            </label>
            <label className={`proposal-payment-option ${paymentPlan === "split" ? "is-selected" : ""}`}>
              <input type="radio" name="paymentPlan" value="split" checked={paymentPlan === "split"} onChange={() => setPaymentPlan("split")} />
              <span><strong>Du mokėjimai</strong><small>{proposal.paymentOptions.splitPercent}% avansas dabar, likutis užbaigus projektą</small></span>
            </label>
          </fieldset>
          <label className="proposal-label">
            Patvirtinančio asmens vardas ir pavardė
            <input value={acceptedName} onChange={(event) => setAcceptedName(event.target.value)} minLength={2} required />
          </label>
          <label className="proposal-checkbox">
            <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} required />
            <span>Sutinku su šio pasiūlymo apimtimi, kaina, sąlygomis ir pasirinktu mokėjimo planu. Susipažinau su <a href="https://stilloak-studio.com/web-services-terms" target="_blank" rel="noreferrer">paslaugų sąlygomis</a> ir <a href="https://stilloak-studio.com/web-services-privacy" target="_blank" rel="noreferrer">privatumo informacija</a>.</span>
          </label>
          <button className="proposal-primary-button" type="submit" disabled={accepting || !acceptedTerms || acceptedName.trim().length < 2}>
            {accepting ? <Loader2 className="proposal-spinner" size={19} /> : <FileCheck2 size={19} />}
            {accepting ? "Patvirtinama..." : "Patvirtinti pasiūlymą"}
          </button>
        </form>
      )}

      <footer className="proposal-footer">
        <span>TILVOMA</span>
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
      </footer>
    </main>
  );
}

export default ProposalPage;
