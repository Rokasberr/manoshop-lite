import { FormEvent, MouseEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  ExternalLink,
  PanelsTopLeft,
  RefreshCw,
  CalendarDays,
  Code2,
  CircleCheck,
  MessageSquare,
  Rocket,
  Facebook,
  Globe2,
  Headphones,
  Instagram,
  LayoutDashboard,
  Mail,
  Menu,
  MonitorSmartphone,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  WalletCards,
  X
} from "lucide-react";
import { legalLinks } from "./data/siteContent";
import CookieConsentBanner from "./components/CookieConsentBanner";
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
  { icon: MessageSquare, title: "Aptarimas", text: "Išsiaiškiname, ką klientas turėtų galėti padaryti svetainėje." },
  { icon: CalendarDays, title: "Planavimas", text: "Suderiname, ką sukursime, kiek tai kainuos ir kada galėsime paleisti." },
  { icon: Code2, title: "Kūrimas", text: "Paruošiame dizainą ir sukuriame sutartas funkcijas." },
  { icon: CircleCheck, title: "Testavimas", text: "Patikriname svarbiausius veiksmus telefone ir kompiuteryje." },
  { icon: Rocket, title: "Paleidimas", text: "Prijungiame domeną ir perduodame svetainę." }
];

const projects = [
  {
    key: "mademoiselle",
    name: "Studio Mademoiselle",
    category: "Grožio studijos svetainė su rezervacijomis",
    description: "Klientai vienoje vietoje randa paslaugas, kainas ir laisvus laikus bei rezervuoja vizitą internetu.",
    href: mademoiselleUrl,
    domain: "studiomademoiselle.com",
    service: "booking",
    image: "studiomademoiselle"
  },
  {
    key: "stilloak_studio",
    name: "Stilloak Studio",
    category: "Finansų ir produktyvumo platforma",
    description: "Vienoje paskyroje galima planuoti biudžetą, sekti išlaidas ir matyti, kiek liko iki taupymo tikslo.",
    href: "https://stilloak-studio.com/",
    domain: "stilloak-studio.com",
    service: "saas",
    image: "stilloak-studio"
  }
] as const;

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
    question: "Ar galite atnaujinti jau veikiančią svetainę?",
    answer: "Taip. Atsiųskite svetainės nuorodą. Įvertinsime jos dizainą, turinį ir funkcijas bei pasiūlysime atnaujinimo apimtį."
  },
  {
    question: "Per kiek laiko sukuriama svetainė?",
    answer: "Terminą sutariame įvertinę puslapių skaičių, funkcijas ir turinio paruošimą. Planuojamą paleidimo datą nurodome pasiūlyme."
  },
  {
    question: "Ar padedate paruošti tekstus ir nuotraukas?",
    answer: "Galime padėti susidėlioti turinio struktūrą, suredaguoti tekstus ir atrinkti tinkamus vaizdus. Turinio paruošimo apimtį aptariame prieš pradėdami darbus."
  },
  {
    question: "Ką daryti, jei vėliau reikės papildomų funkcijų?",
    answer: "Susisiekite su mumis. Įvertinsime, kaip naujas funkcijas įdiegti jūsų svetainėje, ir pateiksime atskirą pasiūlymą."
  },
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
    `Sveiki,\n\n${requestMessage}\n\nVardas – ${form.name}\nEl. paštas – ${form.email}\nTelefonas – ${form.phone || "-"}${showBudget ? `\nBiudžetas – ${form.budget}` : ""}`
  );
  const mailtoHref = `mailto:${contactEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

  const updateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    if (status === "sending") return;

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

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      document.getElementById("cinema-menu-toggle")?.focus();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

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
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setMenuOpen(false);

    const targetId = href.replace(/^#/, "");
    const target = document.getElementById(targetId);
    if (!target) return;

    window.history.replaceState(null, "", href);
    scrollTo(target);
    const heading = target.querySelector<HTMLElement>("h1, h2") ?? target.closest("section")?.querySelector("h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  };

  const submitLead = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending" || status === "sent") return;
    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus("idle");
      const firstInvalidField = event.currentTarget.elements.namedItem(Object.keys(nextErrors)[0]);
      if (firstInvalidField instanceof HTMLElement) firstInvalidField.focus();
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
    ["Darbai", "#portfolio"],
    ["Procesas", "#procesas"],
    ["Kainos", "#kainos"],
    ["D.U.K.", "#duk"],
    ["Kontaktai", "#kontaktai"]
  ];

  return (
    <div className="cinema-home" id="top">
      <a className="cinema-skip" href="#turinys">Pereiti prie turinio</a>
      <header className="cinema-header">
        <div className="cinema-wrap cinema-header-inner">
          <a className="cinema-brand" href="#top" aria-label="Stilloak Web pradžia" onClick={(event) => navigateToSection(event, "#top")}>
            <span className="cinema-logo"><img src="/stilloak-logo.svg" alt="" width="42" height="42" /></span>
            Stilloak Web Studio
          </a>
          <button
            id="cinema-menu-toggle"
            className="cinema-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Uždaryti navigaciją" : "Atidaryti navigaciją"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
          </button>
          <nav id="primary-navigation" className="cinema-nav" data-open={menuOpen} aria-label="Pagrindinė navigacija">
            {navLinks.map(([label, href]) => (
              <a key={href} href={href} onClick={(event) => navigateToSection(event, href)}>{label}</a>
            ))}
            <a className="cinema-nav-phone" href={contactPhoneHref} onClick={() => trackCta("header", "phone")}>
              <Phone size={15} aria-hidden="true" /> {contactPhone}
            </a>
          </nav>
        </div>
      </header>

      <main id="turinys" tabIndex={-1}>
        <section className="cinema-hero" aria-labelledby="hero-title">
          <div className="cinema-wrap cinema-hero-layout">
            <div className="cinema-hero-copy">
              <a className="cinema-hero-price" href="#kainos" onClick={(event) => navigateToSection(event, "#kainos")}>
                Svetainių atnaujinimas nuo {webServices.refresh.price}
              </a>
              <h1 id="hero-title">Svetainės, kuriose klientui <span>lengva užsisakyti.</span></h1>
              <p>Kuriame ir atnaujiname svetaines verslui. Jūsų klientai gali pateikti užklausą, rezervuoti vizitą ar apsipirkti tiesiai iš telefono.</p>
              <div className="cinema-hero-actions">
                <a className="cinema-button" href="#kontaktai" onClick={(event) => {
                  trackCta("hero", "quote");
                  navigateToSection(event, "#kontaktai");
                }}>
                  Gauti pasiūlymą <ArrowRight size={19} aria-hidden="true" />
                </a>
                <a className="cinema-text-link" href="#portfolio" onClick={(event) => {
                  trackCta("hero", "portfolio");
                  navigateToSection(event, "#portfolio");
                }}>
                  Pamatyti darbus <ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
              <small>Pateikite užklausą be įsipareigojimų.</small>
            </div>
            <figure className="cinema-hero-visual">
              <img className="cinema-hero-art" src="/stilloak-salon-hero.webp"
                alt="Salono svetainės ir vizito rezervacijos pavyzdys telefone"
                width="790" height="760" fetchPriority="high" />
              <figcaption><strong>Rezervacija internetu</strong><span>Salono svetainės dizaino pavyzdys</span></figcaption>
            </figure>
          </div>
        </section>

        <ul className="cinema-wrap cinema-proof" aria-label="Patirtis ir bendradarbiavimas">
          <li><span className="cinema-proof-number">1+</span><strong>metų patirtis</strong></li>
          <li><strong>Aiški kaina iš anksto</strong><small>Suderiname darbus, kainą ir terminą</small></li>
          <li><strong>Nuo dizaino iki paleidimo</strong><small>Paruošiame svetainę ir prijungiame domeną</small></li>
        </ul>

        <section className="cinema-wrap cinema-start" aria-labelledby="cinema-start-title">
          <h2 id="cinema-start-title">Nuo ko pradedame?</h2>
          <div className="cinema-start-grid">
            <button type="button" className="cinema-start-card" onClick={() => selectService({ service: "refresh" })}>
              <RefreshCw size={23} aria-hidden="true" />
              <span className="cinema-start-copy">
                <strong>Atnaujinti turimą svetainę</strong>
                <span>Peržiūrėsime esamą svetainę ir pasiūlysime, ką atnaujinti, kad klientui būtų lengviau ja naudotis.</span>
              </span>
              <span className="cinema-start-price">Nuo {webServices.refresh.price}<ArrowRight size={17} aria-hidden="true" /></span>
            </button>
            <button type="button" className="cinema-start-card" onClick={() => selectService({ service: "website" })}>
              <PanelsTopLeft size={23} aria-hidden="true" />
              <span className="cinema-start-copy">
                <strong>Sukurti naują svetainę</strong>
                <span>Padėsime suplanuoti puslapius, pristatyti paslaugas ir įdiegti patogų būdą pateikti užklausą.</span>
              </span>
              <span className="cinema-start-price">Nuo {webServices.website.price}<ArrowRight size={17} aria-hidden="true" /></span>
            </button>
          </div>
        </section>

        <IndustrySection onSelect={selectService} />

        <section id="portfolio" className="cinema-work" aria-labelledby="portfolio-title">
          <div className="cinema-wrap cinema-work-heading">
            <h2 id="portfolio-title">Atrinkti darbai</h2>
          </div>
          <div className="cinema-wrap cinema-work-grid">
            {projects.map(({ key, name, category, description, href, domain, service, image }) => (
              <article key={key} className={`cinema-project cinema-project-${service}`}>
                <div className="cinema-project-layout">
                  <div className="cinema-project-copy" data-reveal>
                    <span className="cinema-project-category">{category}</span>
                    <h3>{name}</h3>
                    <p>{description}</p>
                    <div className="cinema-project-actions">
                      <a className="cinema-text-link" href={href} target="_blank" rel="noopener noreferrer"
                        aria-label={`Žiūrėti projektą „${name}“`}
                        onClick={() => trackCta("portfolio", `open_${key}`)}>
                        Atidaryti svetainę <ExternalLink size={16} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                  <div className="cinema-project-screens" data-reveal>
                    <div className="cinema-project-desktop">
                      <div aria-hidden="true">{domain}</div>
                      <img src={`/${image}-desktop.webp`} alt={`„${name}“ svetainės vaizdas kompiuteryje`}
                        width="1440" height="900" loading="lazy" decoding="async" />
                    </div>
                    <img className="cinema-project-phone" src={`/${image}-mobile.webp`} alt={`„${name}“ svetainės vaizdas telefone`}
                      width="390" height="760" loading="lazy" decoding="async" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <ServicesSection onSelect={selectService} />

        <section id="procesas" className="cinema-process" aria-labelledby="process-title">
          <div className="cinema-wrap cinema-process-layout">
            <h2 id="process-title" data-reveal>Kaip dirbame</h2>
            <ol className="cinema-timeline" data-reveal>
              {processSteps.map((step) => (
                <li key={step.title}>
                  <span className="cinema-step-icon"><step.icon size={21} aria-hidden="true" /></span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="duk" className="cinema-paper" aria-labelledby="faq-title">
          <div className="cinema-wrap cinema-split">
            <h2 id="faq-title" data-reveal>Dažniausi klausimai</h2>
            <div className="cinema-faq-list" data-reveal>
              {commonQuestions.map((item) => (
                <details className="cinema-faq-item" key={item.question}>
                  <summary>{item.question}<Plus size={18} aria-hidden="true" /></summary>
                  <p>{item.answer}</p>
                </details>
              ))}
              <details className="cinema-faq-item cinema-project-details" open={window.location.hash === "#kliento-zona" || undefined}>
                <summary>Daugiau apie projekto eigą ir svetainės paruošimą<Plus size={18} aria-hidden="true" /></summary>
                <section id="kliento-zona" className="section client-experience-section" aria-labelledby="client-experience-title">
                  <div className="client-experience-panel" data-reveal>
                    <div className="client-experience-copy">
                      <span className="section-eyebrow">Skaidrus bendradarbiavimas</span>
                      <h2 id="client-experience-title">Projekto eiga vienoje vietoje</h2>
                      <p>
                        Gavę privatų projekto puslapį visada žinosite, kas vyksta dabar, ką reikia patvirtinti ir kokie
                        mokėjimai ar dokumentai jau paruošti.
                      </p>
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
              </details>
            </div>
          </div>
        </section>

        <section id="kontaktai" className="cinema-contact" aria-labelledby="contact-title">
          <div className="cinema-wrap cinema-split">
            <div className="cinema-contact-copy" data-reveal>
              <h2 id="contact-title" tabIndex={-1}>Ko reikia jūsų <span>svetainei?</span></h2>
              <p>Trumpai aprašykite savo veiklą ir ko tikitės iš svetainės. Jei ją jau turite, pridėkite nuorodą.</p>
              <a className="cinema-button" href={contactPhoneHref} onClick={() => trackCta("contact", "phone")}>
                <Phone size={17} aria-hidden="true" /> Skambinti {contactPhone}
              </a>
            </div>

            <form className="cinema-form" onSubmit={submitLead} noValidate data-reveal>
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

              <div className="field-grid cinema-form-details">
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
                <label className="cinema-form-wide">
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
              </div>

              <div className="field-grid cinema-form-options">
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
                  <button className="cinema-button cinema-button-outline" type="button" onClick={startNewOrder}>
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
                className="cinema-button cinema-submit"
                type="submit"
                disabled={status === "sending" || status === "sent"}
              >
                <span>{status === "sending" ? "Siunčiama..." : status === "sent" ? "Užklausa pateikta" : "Pateikti užklausą"}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="cinema-footer">
        <div className="cinema-wrap cinema-footer-layout">
          <div className="cinema-footer-bar">
            <a className="cinema-brand" href="#top" onClick={(event) => navigateToSection(event, "#top")}>
              <span className="cinema-logo"><img src="/stilloak-logo.svg" alt="" width="42" height="42" /></span>
              Stilloak Web Studio
            </a>
            <div className="cinema-footer-contact">
              <a href={contactPhoneHref} onClick={() => trackCta("footer", "phone")}>
                <Phone size={17} aria-hidden="true" /> Skambinti {contactPhone}
              </a>
              <a href={`mailto:${contactEmail}`} onClick={() => trackCta("footer", "email")}>
                <Mail size={17} aria-hidden="true" /> {contactEmail}
              </a>
            </div>
            <nav className="cinema-footer-social" aria-label="Stilloak Studio socialiniai tinklai">
              <a
                href={socialLinks[0].href}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackCta("footer", "facebook")}
                aria-label="Stilloak Studio Facebook (atsidarys naujame lange)"
              >
                <Facebook size={18} aria-hidden="true" /> Facebook
              </a>
              <a
                href={socialLinks[1].href}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackCta("footer", "instagram")}
                aria-label="Stilloak Studio Instagram (atsidarys naujame lange)"
              >
                <Instagram size={18} aria-hidden="true" /> Instagram
              </a>
            </nav>
          </div>
          <nav className="cinema-legal" aria-label="Teisinė informacija">
            {legalLinks.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <div className="cinema-footer-meta">
            <p>© 2026 Stilloak Studio. Visos teisės saugomos.</p>
            <CookieConsentBanner inlineSettings />
          </div>
        </div>
      </footer>
      <ServiceConsultant onSelect={selectService} />
    </div>
  );
}

export default App;
