import { FormEvent, MouseEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  ExternalLink,
  Facebook,
  Globe2,
  Headphones,
  Instagram,
  LayoutDashboard,
  Mail,
  Menu,
  MonitorSmartphone,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  WalletCards,
  X
} from "lucide-react";
import ServiceConsultant from "./components/ServiceConsultant";
import { IndustrySection, ServicesSection } from "./components/HomeServices";
import { maintenancePriceLabel, websiteScopes, websiteScopeOptions, type WebsiteScope } from "./data/pricing";
import { socialLinks } from "./data/socialLinks";
import { getPriceLabel, webServices, webServiceOptions, type ServiceSelection, type WebService } from "./data/webServices";
import { trackAnalyticsEvent, trackGoogleAdsLead, trackMetaEvent } from "./lib/analytics";
import { getLeadAttribution } from "./lib/leadAttribution";

type FormState = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: WebService | "";
  scope: WebsiteScope;
  industry: string;
  maintenance: boolean;
  budget: string;
  message: string;
  website: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

type LeadResponse = {
  requestNumber?: string;
  message?: string;
};

const initialFormState: FormState = {
  name: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  scope: "start",
  industry: "",
  maintenance: false,
  budget: "",
  message: "",
  website: ""
};

const contactEmail = "labas@stilloak-studio.com";
const contactPhone = "+370 638 43445";
const contactPhoneHref = "tel:+37063843445";
const mademoiselleUrl = "https://www.studiomademoiselle.com/";
const apiBaseUrl = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const leadEndpoint =
  import.meta.env.VITE_WEB_LEAD_ENDPOINT || (apiBaseUrl ? `${apiBaseUrl}/web-service-requests` : "");

const processSteps = [
  {
    title: "Užklausa",
    text: "Pasirenkate projekto kryptį ir trumpai papasakojate, ko reikia jūsų verslui."
  },
  {
    title: "Aptarimas",
    text: "Susisiekiame, patiksliname tikslus, turinį, funkcijas ir terminą."
  },
  {
    title: "Kūrimas",
    text: "Kuriame dizainą ir svetainę, testuojame bei deriname svarbiausias detales."
  },
  {
    title: "Paleidimas",
    text: "Prijungiame domeną, paleidžiame svetainę ir perduodame paruoštą rezultatą."
  }
];

const trustSignals = [
  {
    icon: ShieldCheck,
    title: "Saugus ryšys",
    text: "HTTPS ir saugus užklausų perdavimas."
  },
  {
    icon: MonitorSmartphone,
    title: "Responsive dizainas",
    text: "Patogu telefone, planšetėje ir kompiuteryje."
  },
  {
    icon: Sparkles,
    title: "SEO pagrindai",
    text: "Tvarkinga struktūra paieškos sistemoms."
  },
  {
    icon: Globe2,
    title: "Domeno prijungimas",
    text: "Padedame paleisti svetainę jūsų domene."
  },
  {
    icon: Headphones,
    title: "Pagalba po paleidimo",
    text: "Lieka aiškus kontaktas ir tolimesnė pagalba."
  }
];

const clientExperience = [
  {
    icon: LayoutDashboard,
    title: "Visa eiga vienoje vietoje",
    text: "Per privačią nuorodą matysite projekto būseną, terminą ir darbų planą."
  },
  {
    icon: WalletCards,
    title: "Aiškūs mokėjimai",
    text: "Galite mokėti visą sumą iškart arba pasirinkti avansą ir likutį. Sąskaitos pateikiamos vienoje vietoje."
  },
  {
    icon: ShieldCheck,
    title: "Patvirtinimai ir pastabos",
    text: "Prie kiekvieno darbo galėsite pateikti pastabą, prašyti pakeitimo arba patvirtinti rezultatą."
  }
];

const commonQuestions = [
  {
    question: "Ar užklausa mane įpareigoja pirkti?",
    answer: "Ne. Pirmiausia peržiūrime poreikį ir pateikiame aiškų pasiūlymą su darbų apimtimi, terminu ir kaina."
  },
  {
    question: "Kada pradedami darbai?",
    answer: "Darbai pradedami patvirtinus pasiūlymą ir gavus pasirinktą pirmą mokėjimą – visą sumą arba avansą. Tiksli pradžia ir terminas nurodomi pasiūlyme."
  },
  {
    question: "Ar matysiu, kas jau atlikta?",
    answer: "Taip. Po pasiūlymo patvirtinimo privati nuoroda tampa projekto puslapiu, kuriame matoma darbų eiga, mokėjimai ir dokumentai."
  },
  {
    question: "Ar svetainė veiks telefone?",
    answer: "Taip. Mobilus vaizdas, aiški navigacija ir patogūs kontaktų veiksmai yra bazinė kiekvieno projekto dalis."
  }
];

function needsBudget({ service, scope }: FormState) {
  return Boolean(service && service !== "maintenance" && (service !== "website" || scope === "custom"));
}

function scrollTo(target: HTMLElement) {
  target.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    block: "start"
  });
}

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (form.website.trim()) {
    errors.website = "Forma negali būti pateikta.";
  }

  if (form.name.trim().length < 2) {
    errors.name = "Įrašykite vardą.";
  }

  if (!emailPattern.test(form.email.trim())) {
    errors.email = "Įrašykite teisingą el. pašto adresą.";
  }

  if (!form.service) {
    errors.service = "Pasirinkite paslaugą.";
  }

  if (needsBudget(form) && !form.budget) {
    errors.budget = "Pasirinkite orientacinį biudžetą.";
  }

  if (form.message.trim().length < 20) {
    errors.message = "Trumpai aprašykite projektą bent keliais sakiniais.";
  }

  return errors;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formState, setForm] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback" | "error">("idle");
  const [requestNumber, setRequestNumber] = useState("");

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }

    document.documentElement.classList.add("reveal-enabled");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -5% 0px" }
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("reveal-enabled");
    };
  }, []);

  const form = {
    ...formState,
    packageId: formState.service === "website" ? formState.scope : "custom"
  };
  const serviceName = form.service ? webServices[form.service].name : "";
  const priceLabel = form.service ? getPriceLabel(form.service, form.scope) : "";
  const showBudget = needsBudget(form);
  const requestDetails = [
    `Paslauga – ${serviceName}`,
    form.industry && `Veikla – ${form.industry}`,
    form.service === "website" && `Apimtis – ${websiteScopes[form.scope].name}`,
    priceLabel && `${form.service === "maintenance" ? "Kaina" : "Orientacinė kaina"} – ${priceLabel}`,
    form.maintenance && form.service !== "maintenance" && `Pageidaujama priežiūra – ${maintenancePriceLabel}`
  ].filter(Boolean).join("\n");
  const requestMessage = `${requestDetails}\n\n${form.message.trim()}`;
  const mailtoSubject = encodeURIComponent("Stilloak Web užklausa");
  const mailtoBody = encodeURIComponent(
    `Sveiki,\n\n${requestMessage}\n\nVardas – ${form.name}\nEl. paštas – ${form.email}\nĮmonė – ${form.company || "-"}\nTelefonas – ${form.phone || "-"}${showBudget ? `\nBiudžetas – ${form.budget}` : ""}`
  );
  const mailtoHref = `mailto:${contactEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

  const updateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));

    if (status !== "sent") {
      setStatus("idle");
      setRequestNumber("");
    }
  };

  const startNewOrder = () => {
    setForm(initialFormState);
    setErrors({});
    setStatus("idle");
    setRequestNumber("");
    goToContact();
  };

  const goToContact = () => {
    window.history.replaceState(null, "", "#kontaktai");
    const target = document.getElementById("kontaktai");
    if (target) scrollTo(target);
    document.getElementById("contact-title")?.focus({ preventScroll: true });
  };

  const selectService = ({ service, industry = "", message }: ServiceSelection) => {
    if (status === "sending") return;

    setForm((current) => ({
      ...(status === "sent" ? initialFormState : current),
      service,
      scope: initialFormState.scope,
      industry,
      ...(message === undefined ? {} : { message: status === "sent" || !current.message.trim() ? message : `${current.message}\n\n${message}` }),
      maintenance: initialFormState.maintenance
    }));
    setErrors((current) => ({ ...current, service: undefined, budget: undefined }));
    setStatus("idle");
    setRequestNumber("");
    trackAnalyticsEvent("select_package", { package_id: service === "website" ? initialFormState.scope : "custom", service });
    goToContact();
  };

  const trackCta = (location: string, action: string) => {
    trackAnalyticsEvent("cta_click", { location, action });
  };

  const navigateToSection = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMenuOpen(false);

    const targetId = href.replace(/^#/, "");
    const target = document.getElementById(targetId);
    if (!target) return;

    window.history.replaceState(null, "", href);
    scrollTo(target);
  };

  const submitLead = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus("idle");
      return;
    }

    if (!leadEndpoint) {
      setStatus("fallback");
      return;
    }

    setStatus("sending");
    setRequestNumber("");

    try {
      const response = await fetch(leadEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          company: form.company.trim() || null,
          packageId: form.packageId,
          budget: showBudget ? form.budget : "",
          message: requestMessage,
          website: form.website,
          attribution: getLeadAttribution()
        })
      });

      const data = (await response.json().catch(() => ({}))) as LeadResponse;

      if (!response.ok) {
        throw new Error(data.message || "Lead endpoint returned an error");
      }

      const metaLeadParameters = { content_name: "web_service_request", package_id: form.packageId };
      trackMetaEvent("Lead", metaLeadParameters);
      trackMetaEvent("Contact", metaLeadParameters);
      trackGoogleAdsLead();
      setRequestNumber(data.requestNumber || "");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const navLinks = [
    ["Paslaugos", "#paslaugos"],
    ["Pavyzdžiai", "#portfolio"],
    ["Kainos", "#kainos"],
    ["Procesas", "#procesas"],
    ["Kontaktai", "#kontaktai"]
  ];

  return (
    <div className="site-shell home-shell">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Stilloak Web pradžia" onClick={(event) => navigateToSection(event, "#top")}>
          <strong>Stilloak</strong>
          <span>Web Studio</span>
        </a>

        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? "Uždaryti navigaciją" : "Atidaryti navigaciją"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={25} aria-hidden="true" /> : <Menu size={27} aria-hidden="true" />}
        </button>

        <nav id="primary-navigation" className={menuOpen ? "nav nav-open" : "nav"} aria-label="Pagrindinė navigacija">
          {navLinks.map(([label, href]) => (
            <a key={href} href={href} onClick={(event) => navigateToSection(event, href)}>
              {label}
            </a>
          ))}
          <a className="nav-cta" href="#kontaktai" onClick={(event) => {
            trackCta("navigation", "get_offer");
            navigateToSection(event, "#kontaktai");
          }}>
            Gauti pasiūlymą <ArrowRight size={17} aria-hidden="true" />
          </a>
        </nav>
      </header>

      <main id="top">
        <div className="hero-stage">
          <picture className="hero-background" aria-hidden="true">
            <source media="(max-width: 760px)" srcSet="/stilloak-vilnius-hero-mobile.webp" />
            <img src="/stilloak-vilnius-hero.webp" alt="" width="1672" height="941" fetchPriority="high" />
          </picture>
          <div className="hero-laptop-screen" aria-hidden="true">
            {[
              { layout: "desktop", viewBox: "0 0 1672 941", alignment: "xMaxYMid slice" },
              { layout: "mobile", viewBox: "776 90 896 851", alignment: "xMidYMid slice" }
            ].map(({ layout, viewBox, alignment }) => (
              <svg key={layout} className={`hero-screen-${layout}`} viewBox={viewBox} preserveAspectRatio={alignment}>
                <defs>
                  <clipPath id={`laptop-display-${layout}`}>
                    <polygon points="1290,502 1594,508 1561,748 1253,715" />
                  </clipPath>
                </defs>
                <g clipPath={`url(#laptop-display-${layout})`}>
                  <image
                    href="/stilloak-auto-booking-screen.webp"
                    x="1220"
                    y="470"
                    width="400"
                    height="320"
                  />
                </g>
              </svg>
            ))}
          </div>
          <section className="hero section" aria-labelledby="hero-title">
            <div className="hero-copy-block">
              <h1 id="hero-title">
                Svetainės, sukurtos <em>jūsų verslui.</em>
              </h1>
              <p>
                Kuriame svetaines, kuriose klientams lengva susipažinti su jūsų paslaugomis, rezervuoti laiką ar pateikti užklausą.
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#kontaktai" onClick={(event) => {
                  trackCta("hero", "order_website");
                  navigateToSection(event, "#kontaktai");
                }}>
                  Aptarti projektą <ArrowRight size={18} aria-hidden="true" />
                </a>
                <a className="button button-secondary" href="#portfolio" onClick={(event) => {
                  trackCta("hero", "view_work");
                  navigateToSection(event, "#portfolio");
                }}>
                  Peržiūrėti darbus <ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
        </div>

        <ServiceConsultant onSelect={selectService} />
        <IndustrySection onSelect={selectService} />
        <ServicesSection onSelect={selectService} />

        <section id="portfolio" className="section portfolio-section" aria-labelledby="portfolio-title">
          <div className="section-intro" data-reveal>
            <h2 id="portfolio-title">Svetainių pavyzdžiai</h2>
          </div>
          <article className="project-showcase" data-reveal>
            <div className="project-copy">
              <span className="project-category">Plaukų studija Vilniuje</span>
              <h3>Studio Mademoiselle</h3>
              <p>Vaivos plaukų studijos svetainėje klientai gali peržiūrėti paslaugas ir kainas bei pasirinkti vizito laiką internetu.</p>
              <ul>
                <li><Check size={17} aria-hidden="true" /> Paslaugų ir kainų katalogas</li>
                <li><Check size={17} aria-hidden="true" /> Vizitų rezervacija internetu</li>
                <li><Check size={17} aria-hidden="true" /> Patogi peržiūra telefone</li>
              </ul>
              <a
                className="button button-primary"
                href={mademoiselleUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCta("portfolio", "open_mademoiselle")}
              >
                Atidaryti svetainę <ExternalLink size={17} aria-hidden="true" />
              </a>
            </div>
            <div className="project-screens">
              <div className="project-desktop">
                <div className="project-address" aria-hidden="true">studiomademoiselle.com</div>
                <img
                  src="/studiomademoiselle-desktop.webp"
                  alt="„Studio Mademoiselle“ pradinis puslapis kompiuteryje"
                  width="1440"
                  height="900"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <img
                className="project-phone"
                src="/studiomademoiselle-mobile.webp"
                alt="„Studio Mademoiselle“ svetainės vaizdas telefone"
                width="390"
                height="760"
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>
          <article className="project-showcase" data-reveal>
            <div className="project-copy">
              <span className="project-category">Finansų ir produktyvumo platforma</span>
              <h3>Stilloak Studio</h3>
              <p>Skaitmeninė platforma, kurioje vartotojai gali planuoti biudžetą, sekti taupymo tikslus ir valdyti savo paskyrą.</p>
              <ul>
                <li><Check size={17} aria-hidden="true" /> Asmeninė vartotojo paskyra</li>
                <li><Check size={17} aria-hidden="true" /> Biudžeto ir taupymo įrankiai</li>
              </ul>
              <a className="button button-primary" href="https://stilloak-studio.com/"
                target="_blank" rel="noopener noreferrer"
                onClick={() => trackCta("portfolio", "open_stilloak_studio")}>
                Atidaryti svetainę <ExternalLink size={17} aria-hidden="true" />
              </a>
            </div>
            <div className="project-screens">
              <div className="project-desktop">
                <div className="project-address" aria-hidden="true">stilloak-studio.com</div>
                <img src="/stilloak-studio-desktop.webp" alt="„Stilloak Studio“ pradinis puslapis kompiuteryje"
                  width="1440" height="900" loading="lazy" decoding="async" />
              </div>
              <img className="project-phone" src="/stilloak-studio-mobile.webp" alt="„Stilloak Studio“ pradinis puslapis telefone"
                width="390" height="760" loading="lazy" decoding="async" />
            </div>
          </article>
        </section>

        <section id="procesas" className="section process-section" aria-labelledby="process-title">
          <div className="section-intro compact-intro process-intro" data-reveal>
            <span>Procesas</span>
            <h2 id="process-title">Kaip viskas vyksta</h2>
          </div>

          <div className="process-grid">
            {processSteps.map((step, index) => (
              <article className="process-step" key={step.title} data-reveal>
                <div className="step-number">{index + 1}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="kliento-zona" className="section client-experience-section" aria-labelledby="client-experience-title">
          <div className="client-experience-panel" data-reveal>
            <div className="client-experience-copy">
              <span className="section-eyebrow">Skaidrus bendradarbiavimas</span>
              <h2 id="client-experience-title">Projekto eiga vienoje vietoje</h2>
              <p>
                Gavę privatų projekto puslapį visada žinosite, kas vyksta dabar, ką reikia patvirtinti ir kokie
                mokėjimai ar dokumentai jau paruošti.
              </p>
              <a className="button button-primary" href="#kontaktai" onClick={(event) => {
                trackCta("client_portal", "start_project");
                navigateToSection(event, "#kontaktai");
              }}>
                Aptarti projektą <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
            <div className="client-experience-grid">
              {clientExperience.map((item) => (
                <article className="client-experience-card" key={item.title}>
                  <span><item.icon size={21} aria-hidden="true" /></span>
                  <div><h3>{item.title}</h3><p>{item.text}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section trust-section" aria-labelledby="trust-title">
          <div className="trust-panel" data-reveal>
            <div className="trust-heading">
              <div>
                <h2 id="trust-title">Kas įeina į svetainės paruošimą</h2>
                <p>Pasirūpiname svarbiausiais techniniais ir praktiniais dalykais, kad po paleidimo turėtumėte normaliai veikiančią verslo svetainę.</p>
              </div>
              <span>Stilloak Web standartas</span>
            </div>
            <div className="trust-grid">
              {trustSignals.map((signal) => (
                <article className="trust-item" key={signal.title} data-reveal>
                  <span className="trust-item-icon">
                    <signal.icon size={20} aria-hidden="true" />
                  </span>
                  <strong>{signal.title}</strong>
                  <small>{signal.text}</small>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section faq-section" aria-labelledby="faq-title">
          <div className="section-intro compact-intro" data-reveal>
            <span>Dažniausi klausimai</span>
            <h2 id="faq-title">Aiškūs atsakymai prieš pradedant.</h2>
            <p>Trumpai apie pasiūlymą, darbų pradžią ir projekto valdymą.</p>
          </div>
          <div className="faq-list" data-reveal>
            {commonQuestions.map((item) => (
              <details className="faq-item" key={item.question}>
                <summary>{item.question}<span aria-hidden="true">+</span></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="kontaktai" className="section contact-panel" aria-labelledby="contact-title">
          <div className="contact-copy" data-reveal>
            <span className="contact-kicker">Pradėkime bendradarbiauti</span>
            <h2 id="contact-title" tabIndex={-1}>Aptarkime jūsų projektą.</h2>
            <p>
              Peržiūrėsime jūsų situaciją, patikslinsime tikslus ir pasiūlysime tinkamiausią projekto kryptį.
              Pirmoji konsultacija nieko neįpareigoja.
            </p>
            <div className="response-time">
              <Clock3 size={21} aria-hidden="true" />
              <span>Atsakome per 24 val.</span>
            </div>
            <a className="contact-email" href={`mailto:${contactEmail}`} onClick={() => trackCta("contact", "email")}>
              <Mail size={18} aria-hidden="true" /> {contactEmail}
            </a>
            <a className="contact-email" href={contactPhoneHref} onClick={() => trackCta("contact", "phone")}>
              <Phone size={18} aria-hidden="true" /> {contactPhone}
            </a>
            <div className="contact-social-links" aria-label="Stilloak Studio socialiniai tinklai">
              <a
                href={socialLinks[0].href}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackCta("contact", "facebook")}
                aria-label="Stilloak Studio Facebook (atsidarys naujame lange)"
              >
                <Facebook size={18} aria-hidden="true" /> Facebook
              </a>
              <a
                href={socialLinks[1].href}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackCta("contact", "instagram")}
                aria-label="Stilloak Studio Instagram (atsidarys naujame lange)"
              >
                <Instagram size={18} aria-hidden="true" /> Instagram
              </a>
            </div>
          </div>

          <form className="contact-form" onSubmit={submitLead} noValidate data-reveal>
            {form.service ? (
              <div className="selected-plan-summary">
                <div>
                  <span>Pasirinkta paslauga</span>
                  <strong>{serviceName}</strong>
                </div>
                <b>{priceLabel}</b>
              </div>
            ) : null}
            {form.industry && (
              <div className="form-industry">
                <span>Veikla · {form.industry}</span>
                <button type="button" className="offers-link" onClick={() => updateForm("industry", "")}>Pašalinti</button>
              </div>
            )}

            <div className="field-grid">
              <label>
                <span>Vardas</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Jūsų vardas"
                  value={form.name}
                  onChange={(event) => updateForm("name", event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name ? <small className="field-error">{errors.name}</small> : null}
              </label>
              <label>
                <span>Įmonė</span>
                <input
                  type="text"
                  name="company"
                  autoComplete="organization"
                  placeholder="Įmonės pavadinimas"
                  value={form.company}
                  onChange={(event) => updateForm("company", event.target.value)}
                />
              </label>
            </div>

            <div className="field-grid">
              <label>
                <span>El. paštas</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="jusu@pastas.lt"
                  value={form.email}
                  onChange={(event) => updateForm("email", event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email ? <small className="field-error">{errors.email}</small> : null}
              </label>
              <label>
                <span>Telefonas</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="+370..."
                  value={form.phone}
                  onChange={(event) => updateForm("phone", event.target.value)}
                />
              </label>
            </div>

            <div className="field-grid">
              <label>
                <span>Paslauga</span>
                <select
                  name="service"
                  value={form.service}
                  onChange={(event) => updateForm("service", event.target.value as FormState["service"])}
                  aria-invalid={Boolean(errors.service)}
                >
                  <option value="">Pasirinkite paslaugą</option>
                  {webServiceOptions.map((id) => <option key={id} value={id}>{webServices[id].name}</option>)}
                </select>
                {errors.service ? <small className="field-error">{errors.service}</small> : null}
              </label>

              {form.service === "website" && (
                <label>
                  <span>Svetainės apimtis</span>
                  <select name="scope" value={form.scope} onChange={(event) => updateForm("scope", event.target.value as WebsiteScope)}>
                    {websiteScopeOptions.map((id) => <option key={id} value={id}>{websiteScopes[id].name}</option>)}
                  </select>
                </label>
              )}
              {showBudget && (
                <label>
                  <span>Orientacinis biudžetas</span>
                  <select
                    name="budget"
                    value={form.budget}
                    onChange={(event) => updateForm("budget", event.target.value)}
                    aria-invalid={Boolean(errors.budget)}
                  >
                    <option value="">Pasirinkite biudžetą</option>
                    <option value="Dar nežinau">Dar nežinau</option>
                    <option value="Iki 1 000 €">Iki 1 000 €</option>
                    <option value="1 000-2 500 €">1 000-2 500 €</option>
                    <option value="2 500-5 000 €">2 500-5 000 €</option>
                    <option value="5 000 €+">5 000 €+</option>
                  </select>
                  {errors.budget ? <small className="field-error">{errors.budget}</small> : null}
                </label>
              )}
            </div>

            {form.service && form.service !== "maintenance" && (
              <label className="maintenance-option">
                <input type="checkbox" name="maintenance" checked={form.maintenance} onChange={(event) => updateForm("maintenance", event.target.checked)} />
                <span>Domina svetainės priežiūra už {maintenancePriceLabel}</span>
              </label>
            )}

            <label className="message-field">
              <span>Projekto aprašymas</span>
              <textarea
                name="message"
                rows={5}
                placeholder={form.service === "maintenance" ? "Nurodykite svetainės adresą ir kokios pagalbos reikia." : "Trumpai papasakokite apie savo projektą ir tikslus."}
                value={form.message}
                onChange={(event) => updateForm("message", event.target.value)}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message ? <small className="field-error">{errors.message}</small> : null}
            </label>

            <label className="honeypot" aria-hidden="true">
              Website
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) => updateForm("website", event.target.value)}
              />
            </label>

            {status === "fallback" ? (
              <div className="form-notice" role="status">
                Užklausą galite išsiųsti el. paštu
                <a href={mailtoHref}> {contactEmail}</a>
              </div>
            ) : null}

            {status === "sent" ? (
              <div className="form-notice success" role="status">
                <span>Užklausa gauta{requestNumber ? `. Jūsų užklausos numeris ${requestNumber}.` : "."}</span>
                <button className="button button-secondary" type="button" onClick={startNewOrder}>
                  Pateikti naują užklausą
                </button>
              </div>
            ) : null}

            {status === "error" ? (
              <div className="form-notice error" role="alert">
                Nepavyko išsiųsti užklausos. Parašykite el. paštu
                <a href={mailtoHref}> {contactEmail}</a>
              </div>
            ) : null}

            <button
              className="button button-primary form-submit"
              type="submit"
              disabled={status === "sending" || status === "sent"}
            >
              <span>{status === "sending" ? "Siunčiama..." : status === "sent" ? "Užklausa pateikta" : "Pateikti užklausą"}</span>
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand-block">
          <a className="wordmark footer-wordmark" href="#top" onClick={(event) => navigateToSection(event, "#top")}>
            <strong>Stilloak</strong>
            <span>Web Studio</span>
          </a>
          <p>Svetainės, kurios padeda verslui atrodyti profesionaliai ir augti.</p>
        </div>
        <div>
          <span className="footer-label">Kontaktai</span>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          <br />
          <a href={contactPhoneHref}>{contactPhone}</a>
        </div>
        <div>
          <span className="footer-label">Stilloak Studio</span>
          <p>© 2026 Stilloak Studio. Visos teisės saugomos.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
