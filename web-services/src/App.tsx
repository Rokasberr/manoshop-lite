import { HeroDesignCloud } from "./components/HeroDesignCloud";
import LanguageSwitch from "./components/LanguageSwitch";
import { copy, localPath } from "./lib/language";
import { FormEvent, MouseEvent, useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import {
  ArrowRight,
  ExternalLink,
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
import ProjectComparison from "./components/ProjectComparison";
import ServiceConsultant from "./components/ServiceConsultant";
import { IndustrySection, ServicesSection } from "./components/HomeServices";
import { maintenancePriceLabel, websiteScopes, websiteScopeOptions, type WebsiteScope } from "./data/pricing";
import { socialLinks } from "./data/socialLinks";
import { searchLinks } from "./data/searchLinks";
import { getPriceLabel, webServices, webServiceOptions, type ServiceSelection, type WebService } from "./data/webServices";
import { trackAnalyticsEvent } from "./lib/analytics";
import { getLeadAttribution } from "./lib/leadAttribution";
import { trackConfirmedLead } from "./lib/leadTracking";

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
  { icon: MessageSquare, title: copy("Aptarimas", "Discovery"), text: copy("Išsiaiškiname, ką klientas turėtų galėti padaryti svetainėje.", "We find out what customers need to do on your website.") },
  { icon: CalendarDays, title: copy("Planavimas", "Planning"), text: copy("Suderiname, ką sukursime, kiek tai kainuos ir kada galėsime paleisti.", "We agree on the scope, cost and launch date.") },
  { icon: Code2, title: copy("Kūrimas", "Development"), text: copy("Paruošiame dizainą ir sukuriame sutartas funkcijas.", "We design the site and build the features we agreed on.") },
  { icon: CircleCheck, title: copy("Testavimas", "Testing"), text: copy("Patikriname svarbiausius veiksmus telefone ir kompiuteryje.", "We test the main customer actions on mobile and desktop.") },
  { icon: Rocket, title: copy("Paleidimas", "Launch"), text: copy("Prijungiame domeną ir perduodame svetainę.", "We connect your domain and hand over the website.") }
];

const projects = [
  {
    key: "mademoiselle",
    name: "Studio Mademoiselle",
    category: copy("Grožio studijos svetainė su rezervacijomis", "Beauty studio website with online booking"),
    description: copy("Klientai vienoje vietoje randa paslaugas, kainas ir laisvus laikus bei rezervuoja vizitą internetu.", "Customers can find services, prices and available times in one place and book online."),
    href: mademoiselleUrl,
    service: "booking",
    image: "studiomademoiselle"
  },
  {
    key: "stilloak_studio",
    name: "Stilloak Studio",
    category: copy("Finansų ir produktyvumo platforma", "Finance and productivity platform"),
    description: copy("Vienoje paskyroje galima planuoti biudžetą, sekti išlaidas ir matyti, kiek liko iki taupymo tikslo.", "Plan a budget, track spending and see progress toward savings goals in one account."),
    href: "https://stilloak-studio.com/",
    service: "saas",
    image: "stilloak-studio"
  },
  {
    key: "reset",
    name: "RESET by Stilloak",
    category: copy("Įpročių ir dienos rutinos platforma", "Habit and daily routine platform"),
    description: copy("Susikurk dienos rutiną, žymėk įpročius ir sek pažangą su 7, 30, 60 arba 90 dienų programa. Kontrolinį sąrašą gali išbandyti be paskyros.", "Build a daily routine, log habits and track progress with a 7, 30, 60 or 90 day program. Try the checklist without an account."),
    href: "https://reset.stilloak-studio.com/",
    service: "saas",
    image: "reset"
  }
] as const;

const trustSignals = [
  {
    icon: ShieldCheck,
    title: copy("Saugus ryšys", "Secure connection"),
    text: copy("HTTPS ir saugus užklausų perdavimas.", "HTTPS and secure enquiry submission.")
  },
  {
    icon: MonitorSmartphone,
    title: copy("Responsive dizainas", "Responsive design"),
    text: copy("Patogu telefone, planšetėje ir kompiuteryje.", "Easy to use on mobile, tablet and desktop.")
  },
  {
    icon: Sparkles,
    title: copy("SEO pagrindai", "SEO basics"),
    text: copy("Tvarkinga struktūra paieškos sistemoms.", "A clear structure for search engines.")
  },
  {
    icon: Globe2,
    title: copy("Domeno prijungimas", "Domain setup"),
    text: copy("Padedame paleisti svetainę jūsų domene.", "We help launch the website on your domain.")
  },
  {
    icon: Headphones,
    title: copy("Pagalba po paleidimo", "Post-launch support"),
    text: copy("Lieka aiškus kontaktas ir tolimesnė pagalba.", "You have a point of contact for ongoing help.")
  }
];

const clientExperience = [
  {
    icon: LayoutDashboard,
    title: copy("Visa eiga vienoje vietoje", "Project progress in one place"),
    text: copy("Per privačią nuorodą matysite projekto būseną, terminą ir darbų planą.", "A private link gives you access to your project status, deadline and work plan.")
  },
  {
    icon: WalletCards,
    title: copy("Aiškūs mokėjimai", "Clear payment options"),
    text: copy("Galite mokėti visą sumą iškart arba pasirinkti avansą ir likutį. Sąskaitos pateikiamos vienoje vietoje.", "Pay in full or choose a deposit and balance. Your invoices are available in one place.")
  },
  {
    icon: ShieldCheck,
    title: copy("Patvirtinimai ir pastabos", "Approvals and feedback"),
    text: copy("Prie kiekvieno darbo galėsite pateikti pastabą, prašyti pakeitimo arba patvirtinti rezultatą.", "You can leave feedback, request a change or approve each deliverable.")
  }
];

const commonQuestions = [
  {
    question: copy("Ar galite atnaujinti jau veikiančią svetainę?", "Can you update an existing website?"),
    answer: copy("Taip. Atsiųskite svetainės nuorodą. Įvertinsime jos dizainą, turinį ir funkcijas bei pasiūlysime atnaujinimo apimtį.", "Yes. Send us the website link. We'll review the design, content and features and recommend the scope of the update.")
  },
  {
    question: copy("Per kiek laiko sukuriama svetainė?", "How long does it take to build a website?"),
    answer: copy("Terminą sutariame įvertinę puslapių skaičių, funkcijas ir turinio paruošimą. Planuojamą paleidimo datą nurodome pasiūlyme.", "We agree on a timeline after reviewing the page count, features and content needs. Your proposal includes an estimated launch date.")
  },
  {
    question: copy("Ar padedate paruošti tekstus ir nuotraukas?", "Can you help with copy and images?"),
    answer: copy("Galime padėti susidėlioti turinio struktūrą, suredaguoti tekstus ir atrinkti tinkamus vaizdus. Turinio paruošimo apimtį aptariame prieš pradėdami darbus.", "We can help structure the content, edit copy and select images. We agree on the scope before work begins.")
  },
  {
    question: copy("Ką daryti, jei vėliau reikės papildomų funkcijų?", "What if I need more features later?"),
    answer: copy("Susisiekite su mumis. Įvertinsime, kaip naujas funkcijas įdiegti jūsų svetainėje, ir pateiksime atskirą pasiūlymą.", "Get in touch. We'll review how the features fit into your site and send a separate proposal.")
  },
  {
    question: copy("Ar užklausa mane įpareigoja pirkti?", "Am I committing to a purchase by sending an enquiry?"),
    answer: copy("Ne. Pirmiausia peržiūrime poreikį ir pateikiame aiškų pasiūlymą su darbų apimtimi, terminu ir kaina.", "No. We review what you need and send a proposal with the scope, timeline and price.")
  },
  {
    question: copy("Kada pradedami darbai?", "When does work begin?"),
    answer: copy("Darbai pradedami patvirtinus pasiūlymą ir gavus pasirinktą pirmą mokėjimą – visą sumą arba avansą. Tiksli pradžia ir terminas nurodomi pasiūlyme.", "Work starts once you approve the proposal and we receive the first payment, whether that's the full amount or a deposit. The proposal specifies the start date and timeline.")
  },
  {
    question: copy("Ar matysiu, kas jau atlikta?", "Can I see what's already done?"),
    answer: copy("Taip. Po pasiūlymo patvirtinimo privati nuoroda tampa projekto puslapiu, kuriame matoma darbų eiga, mokėjimai ir dokumentai.", "Yes. Once you approve the proposal, your private link becomes a project page with progress, payments and documents.")
  },
  {
    question: copy("Ar svetainė veiks telefone?", "Will the website work on mobile?"),
    answer: copy("Taip. Mobilus vaizdas, aiški navigacija ir patogūs kontaktų veiksmai yra bazinė kiekvieno projekto dalis.", "Yes. Mobile layouts, clear navigation and easy access to contact options come with every project.")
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
    errors.website = copy("Forma negali būti pateikta.", "The form could not be submitted.");
  }

  if (form.name.trim().length < 2) {
    errors.name = copy("Įrašykite vardą.", "Enter your name.");
  }

  if (!emailPattern.test(form.email.trim())) {
    errors.email = copy("Įrašykite teisingą el. pašto adresą.", "Enter a valid email address.");
  }

  if (!form.service) {
    errors.service = copy("Pasirinkite paslaugą.", "Choose a service.");
  }

  if (needsBudget(form) && !form.budget) {
    errors.budget = copy("Pasirinkite orientacinį biudžetą.", "Select an estimated budget.");
  }

  if (form.message.trim().length < 20) {
    errors.message = copy("Trumpai aprašykite projektą bent keliais sakiniais.", "Describe your project in a few sentences.");
  }

  return errors;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formState, setForm] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback" | "error">("idle");
  const [requestNumber, setRequestNumber] = useState("");
  const submissionPending = useRef(false);

  useEffect(() => {
    if (!leadEndpoint) return;
    const apiOrigin = new URL(leadEndpoint, window.location.href).origin;
    if (apiOrigin !== window.location.origin) {
      preconnect(apiOrigin, { crossOrigin: "anonymous" });
    }
  }, []);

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
    copy(`Paslauga – ${serviceName}`, `Service – ${serviceName}`),
    form.industry && copy(`Veikla – ${form.industry}`, `Industry – ${form.industry}`),
    form.service === "website" && copy(`Apimtis – ${websiteScopes[form.scope].name}`, `Scope – ${websiteScopes[form.scope].name}`),
    priceLabel && copy(`${form.service === "maintenance" ? "Kaina" : "Orientacinė kaina"} – ${priceLabel}`, `${form.service === "maintenance" ? "Price" : "Estimated price"} – ${priceLabel}`),
    form.maintenance && form.service !== "maintenance" && copy(`Pageidaujama priežiūra – ${maintenancePriceLabel}`, `Requested maintenance – ${maintenancePriceLabel}`)
  ].filter(Boolean).join("\n");
  const requestMessage = `${requestDetails}\n\n${form.message.trim()}`;
  const mailtoSubject = encodeURIComponent(copy("Stilloak Web užklausa", "Stilloak Web enquiry"));
  const mailtoBody = encodeURIComponent(
    copy(`Sveiki,\n\n${requestMessage}\n\nVardas – ${form.name}\nEl. paštas – ${form.email}\nTelefonas – ${form.phone || "-"}${showBudget ? `\nBiudžetas – ${form.budget}` : ""}`, `Hello,\n\n${requestMessage}\n\nName – ${form.name}\nEmail – ${form.email}\nPhone – ${form.phone || "-"}${showBudget ? `\nBudget – ${form.budget}` : ""}`)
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
    if (submissionPending.current || status === "sent") return;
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

    submissionPending.current = true;
    setStatus("sending");
    setRequestNumber("");

    const attribution = getLeadAttribution();
    let confirmedRequestNumber: string;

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
          attribution
        })
      });

      if (!response.ok) throw new Error("Lead endpoint returned an error");

      const data = (await response.json()) as LeadResponse;
      if (typeof data.requestNumber !== "string" || !data.requestNumber.trim()) {
        throw new Error("Lead endpoint did not return a request number");
      }
      confirmedRequestNumber = data.requestNumber;
    } catch {
      setStatus("error");
      return;
    } finally {
      submissionPending.current = false;
    }

    setRequestNumber(confirmedRequestNumber);
    setStatus("sent");
    trackConfirmedLead(attribution, form.packageId);
  };

  const navLinks = [
    [copy("Paslaugos", "Services"), "#paslaugos"],
    [copy("Darbai", "Work"), "#portfolio"],
    [copy("Procesas", "Process"), "#procesas"],
    [copy("Kainos", "Pricing"), "#kainos"],
    [copy("D.U.K.", "FAQ"), "#duk"],
    [copy("Kontaktai", "Contact"), "#kontaktai"]
  ];

  return (
    <div className="cinema-home" id="top">
      <a className="cinema-skip" href="#turinys">{copy("Pereiti prie turinio", "Skip to content")}</a>
      <header className="cinema-header">
        <div className="cinema-wrap cinema-header-inner">
          <a className="cinema-brand" href="#top" aria-label={copy("Stilloak Web pradžia", "Stilloak Web home")} onClick={(event) => navigateToSection(event, "#top")}>
            <span className="cinema-logo"><img src="/stilloak-logo.svg" alt="" width="42" height="42" /></span>
            Stilloak Web Studio
          </a>
          <div className="cinema-header-actions">
            <LanguageSwitch />
            <button
              id="cinema-menu-toggle"
              className="cinema-menu-toggle"
              type="button"
              aria-label={menuOpen ? copy("Uždaryti navigaciją", "Close navigation") : copy("Atidaryti navigaciją", "Open navigation")}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
            </button>
          </div>
          <nav id="primary-navigation" className="cinema-nav" data-open={menuOpen} aria-label={copy("Pagrindinė navigacija", "Main navigation")}>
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
          <HeroDesignCloud />
          <div className="cinema-wrap cinema-hero-layout">
            <div className="cinema-hero-copy">
              <a className="cinema-hero-price" href="#kainos" onClick={(event) => navigateToSection(event, "#kainos")}>
                {copy("Svetainių atnaujinimas nuo ", "Website redesigns from ")}{webServices.refresh.price}
              </a>
              <h1 id="hero-title">{copy("Svetainės, kuriose klientui ", "Websites that make it easy ")}<span>{copy("lengva užsisakyti.", "to book or buy.")}</span></h1>
              <p>{copy("Kuriame ir atnaujiname svetaines verslui. Jūsų klientai gali pateikti užklausą, rezervuoti vizitą ar apsipirkti tiesiai iš telefono.", "We build and redesign business websites. Your customers can enquire, book an appointment or shop right from their phone.")}</p>
              <div className="cinema-hero-actions">
                <a className="cinema-button" href="#kontaktai" onClick={(event) => {
                  trackCta("hero", "quote");
                  navigateToSection(event, "#kontaktai");
                }}>
                  {copy("Gauti pasiūlymą ", "Get a quote ")}<ArrowRight size={19} aria-hidden="true" />
                </a>
                <a className="cinema-text-link" href="#portfolio" onClick={(event) => {
                  trackCta("hero", "portfolio");
                  navigateToSection(event, "#portfolio");
                }}>
                  {copy("Pamatyti darbus ", "See our work ")}<ArrowRight size={18} aria-hidden="true" />
                </a>
              </div>
              <small>{copy("Pateikite užklausą be įsipareigojimų.", "Send an enquiry with no obligation.")}</small>
            </div>

          </div>
        </section>

        <ul className="cinema-wrap cinema-proof" aria-label={copy("Patirtis ir bendradarbiavimas", "Experience and collaboration")}>
          <li><span className="cinema-proof-number">3+</span><strong>{copy("metų patirtis", "years of experience")}</strong></li>
          <li><strong>{copy("Aiški kaina iš anksto", "Clear pricing upfront")}</strong><small>{copy("Suderiname darbus, kainą ir terminą", "We agree on the work, price and timeline")}</small></li>
          <li><strong>{copy("Nuo dizaino iki paleidimo", "From design to launch")}</strong><small>{copy("Paruošiame svetainę ir prijungiame domeną", "We build your website and connect your domain")}</small></li>
        </ul>

        <IndustrySection onSelect={selectService} />

        <section id="portfolio" className="cinema-work" aria-labelledby="portfolio-title">
          <div className="cinema-wrap cinema-work-heading">
            <h2 id="portfolio-title">{copy("Atrinkti darbai", "Selected work")}</h2>
          </div>
          <div className="cinema-wrap cinema-work-grid">
            {projects.map(({ key, name, category, description, href, service, image }) => (
              <article key={key} className={`cinema-project cinema-project-${service}`}>
                <div className="cinema-project-layout">
                  <div className="cinema-project-copy" data-reveal>
                    <span className="cinema-project-category">{category}</span>
                    <h3>{name}</h3>
                    <p>{description}</p>
                    <div className="cinema-project-actions">
                      <a className="cinema-text-link" href={href} target="_blank" rel="noopener noreferrer"
                        aria-label={copy(`Žiūrėti projektą „${name}“`, `View the ${name} project`)}
                        onClick={() => trackCta("portfolio", `open_${key}`)}>
                        {copy("Atidaryti svetainę ", "Visit website ")}<ExternalLink size={16} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                  <div className="cinema-project-screens" data-reveal>
                    {key === "reset" ? (
                      <img src={`/${image}-devices.webp`}
                        alt={copy(`„${name}“ svetainė kompiuterio ir telefono ekranuose`, `${name} website on desktop and phone screens`)}
                        width="1240" height="827" loading="lazy" decoding="async" />
                    ) : (
                      <ProjectComparison name={name} image={image} />
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <ServicesSection onSelect={selectService} />

        <section id="procesas" className="cinema-process" aria-labelledby="process-title">
          <div className="cinema-wrap cinema-process-layout">
            <h2 id="process-title" data-reveal>{copy("Kaip dirbame", "How we work")}</h2>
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
            <h2 id="faq-title" data-reveal>{copy("Dažniausi klausimai", "Frequently asked questions")}</h2>
            <div className="cinema-faq-list" data-reveal>
              {commonQuestions.map((item) => (
                <details className="cinema-faq-item" key={item.question}>
                  <summary>{item.question}<Plus size={18} aria-hidden="true" /></summary>
                  <p>{item.answer}</p>
                </details>
              ))}
              <details className="cinema-faq-item cinema-project-details" open={window.location.hash === "#kliento-zona" || undefined}>
                <summary>{copy("Daugiau apie projekto eigą ir svetainės paruošimą", "More about project delivery and website setup")}<Plus size={18} aria-hidden="true" /></summary>
                <section id="kliento-zona" className="section client-experience-section" aria-labelledby="client-experience-title">
                  <div className="client-experience-panel" data-reveal>
                    <div className="client-experience-copy">
                      <span className="section-eyebrow">{copy("Skaidrus bendradarbiavimas", "Clear collaboration")}</span>
                      <h2 id="client-experience-title">{copy("Projekto eiga vienoje vietoje", "Track your project in one place")}</h2>
                      <p>
                        {copy("Gavę privatų projekto puslapį visada žinosite, kas vyksta dabar, ką reikia patvirtinti ir kokie mokėjimai ar dokumentai jau paruošti.", "Your private project page shows what's in progress, what needs your approval and which payments or documents are ready.")}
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
                        <h2 id="trust-title">{copy("Kas įeina į svetainės paruošimą", "What's included in your website setup")}</h2>
                        <p>{copy("Pasirūpiname svarbiausiais techniniais ir praktiniais dalykais, kad po paleidimo turėtumėte normaliai veikiančią verslo svetainę.", "We take care of the technical setup and practical details so your business website is ready to use at launch.")}</p>
                      </div>
                      <span>{copy("Stilloak Web standartas", "The Stilloak Web standard")}</span>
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
              <h2 id="contact-title" tabIndex={-1}>{copy("Ko reikia jūsų ", "What do you need from your ")}<span>{copy("svetainei?", "website?")}</span></h2>
              <p>{copy("Trumpai aprašykite savo veiklą ir ko tikitės iš svetainės. Jei ją jau turite, pridėkite nuorodą.", "Tell us what your business does and what you want the website to do. Include a link if you already have one.")}</p>
              <a className="cinema-button" href={contactPhoneHref} onClick={() => trackCta("contact", "phone")}>
                <Phone size={17} aria-hidden="true" /> {contactPhone}
              </a>
            </div>

            <form className="cinema-form" onSubmit={submitLead} noValidate data-reveal>
              {form.service ? (
                <div className="selected-plan-summary">
                  <div>
                    <span>{copy("Pasirinkta paslauga", "Selected service")}</span>
                    <strong>{serviceName}</strong>
                  </div>
                  <b>{priceLabel}</b>
                </div>
              ) : null}
              {form.industry && (
                <div className="form-industry">
                  <span>{copy("Veikla · ", "Industry · ")}{form.industry}</span>
                  <button type="button" className="offers-link" onClick={() => updateForm("industry", "")}>{copy("Pašalinti", "Remove")}</button>
                </div>
              )}

              <div className="field-grid cinema-form-details">
                <label>
                  <span>{copy("Vardas", "Name")}</span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder={copy("Jūsų vardas", "Your name")}
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name ? <small className="field-error">{errors.name}</small> : null}
                </label>
                <label>
                  <span>{copy("Telefonas", "Phone")}</span>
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
                  <span>{copy("El. paštas", "Email")}</span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder={copy("jusu@pastas.lt", "you@example.com")}
                    value={form.email}
                    onChange={(event) => updateForm("email", event.target.value)}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email ? <small className="field-error">{errors.email}</small> : null}
                </label>
              </div>

              <div className="field-grid cinema-form-options">
                <label>
                  <span>{copy("Paslauga", "Service")}</span>
                  <select
                    name="service"
                    value={form.service}
                    onChange={(event) => updateForm("service", event.target.value as FormState["service"])}
                    aria-invalid={Boolean(errors.service)}
                  >
                    <option value="">{copy("Pasirinkite paslaugą", "Select a service")}</option>
                    {webServiceOptions.map((id) => <option key={id} value={id}>{webServices[id].name}</option>)}
                  </select>
                  {errors.service ? <small className="field-error">{errors.service}</small> : null}
                </label>

                {form.service === "website" && (
                  <label>
                    <span>{copy("Svetainės apimtis", "Website scope")}</span>
                    <select name="scope" value={form.scope} onChange={(event) => updateForm("scope", event.target.value as WebsiteScope)}>
                      {websiteScopeOptions.map((id) => <option key={id} value={id}>{websiteScopes[id].name}</option>)}
                    </select>
                  </label>
                )}
                {showBudget && (
                  <label>
                    <span>{copy("Orientacinis biudžetas", "Estimated budget")}</span>
                    <select
                      name="budget"
                      value={form.budget}
                      onChange={(event) => updateForm("budget", event.target.value)}
                      aria-invalid={Boolean(errors.budget)}
                    >
                      <option value="">{copy("Pasirinkite biudžetą", "Select a budget")}</option>
                      <option value="Dar nežinau">{copy("Dar nežinau", "Not sure yet")}</option>
                      <option value="Iki 1 000 €">{copy("Iki 1 000 €", "Up to €1,000")}</option>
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
                  <span>{copy("Domina svetainės priežiūra už ", "I'd like website maintenance for ")}{maintenancePriceLabel}</span>
                </label>
              )}

              <label className="message-field">
                <span>{copy("Projekto aprašymas", "Project description")}</span>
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
                  {copy("Užklausą galite išsiųsti el. paštu", "You can send your enquiry by email")}
                  <a href={mailtoHref}> {contactEmail}</a>
                </div>
              ) : null}

              {status === "sent" ? (
                <div className="form-notice success" role="status">
                  <span>{copy("Užklausa gauta", "Enquiry received")}{copy(`. Jūsų užklausos numeris ${requestNumber}.`, `. Your enquiry number is ${requestNumber}.`)}</span>
                  <button className="cinema-button cinema-button-outline" type="button" onClick={startNewOrder}>
                    {copy("Pateikti naują užklausą", "Send another enquiry")}
                  </button>
                </div>
              ) : null}

              {status === "error" ? (
                <div className="form-notice error" role="alert">
                  {copy("Nepavyko išsiųsti užklausos. Parašykite el. paštu", "We couldn't send your enquiry. Email us at")}
                  <a href={mailtoHref}> {contactEmail}</a>
                </div>
              ) : null}

              <button
                className="cinema-button cinema-submit"
                type="submit"
                disabled={status === "sending" || status === "sent"}
              >
                <span>{status === "sending" ? copy("Siunčiama...", "Sending...") : status === "sent" ? copy("Užklausa pateikta", "Enquiry sent") : copy("Pateikti užklausą", "Send enquiry")}</span>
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
                <Phone size={17} aria-hidden="true" /> {contactPhone}
              </a>
              <a href={`mailto:${contactEmail}`} onClick={() => trackCta("footer", "email")}>
                <Mail size={17} aria-hidden="true" /> {contactEmail}
              </a>
            </div>
            <nav className="cinema-footer-social" aria-label={copy("Stilloak Studio socialiniai tinklai", "Stilloak Studio on social media")}>
              <a
                href={socialLinks[0].href}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackCta("footer", "facebook")}
                aria-label={copy("Stilloak Studio Facebook (atsidarys naujame lange)", "Stilloak Studio on Facebook (opens in a new tab)")}
              >
                <Facebook size={18} aria-hidden="true" /> Facebook
              </a>
              <a
                href={socialLinks[1].href}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackCta("footer", "instagram")}
                aria-label={copy("Stilloak Studio Instagram (atsidarys naujame lange)", "Stilloak Studio on Instagram (opens in a new tab)")}
              >
                <Instagram size={18} aria-hidden="true" /> Instagram
              </a>
            </nav>
          </div>
          {copy("lt", "en") === "lt" && (
            <nav className="cinema-legal" aria-label="Paslaugos ir informacija">
              {Object.entries(searchLinks).map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            </nav>
          )}
          <nav className="cinema-legal" aria-label={copy("Teisinė informacija", "Legal information")}>
            {legalLinks.map(([label, href]) => <a key={href} href={localPath(href)}>{label}</a>)}
          </nav>
          <div className="cinema-footer-meta">
            <p>{copy("© 2026 Stilloak Studio. Visos teisės saugomos.", "© 2026 Stilloak Studio. All rights reserved.")}</p>
            <CookieConsentBanner inlineSettings />
          </div>
        </div>
      </footer>
      <ServiceConsultant onSelect={selectService} />
    </div>
  );
}

export default App;
