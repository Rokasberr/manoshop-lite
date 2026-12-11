import { copy, localPath, setPageMetadata } from "./lib/language";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { useEffect } from "react";
import PublicPageShell from "./components/PublicPageShell";

type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

type LegalPageContent = {
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  sections: LegalSection[];
};

const contactEmail = "labas@stilloak-studio.com";

const legalPages: Record<string, LegalPageContent> = {
  "/web-services-privacy": {
    eyebrow: copy("STILLOAK WEB · PRIVATUMAS", "STILLOAK WEB · PRIVACY"),
    title: copy("Privatumo informacija", "Privacy information"),
    description: copy("Kaip tvarkome svetainės projekto užklausos, pasiūlymo, mokėjimo ir projekto vykdymo duomenis.", "How we handle data relating to website enquiries, proposals, payments and project delivery."),
    highlights: [
      copy("Renkame tik paslaugai reikalingus duomenis", "We collect only the data needed to provide our services"),
      copy("Kortelės duomenis tvarko mokėjimų paslaugų teikėjas", "Our payment service provider handles card details"),
      copy("Dėl savo duomenų galite kreiptis el. paštu", "You can email us about your personal data")
    ],
    sections: [
      {
        heading: copy("Kokius duomenis tvarkome", "Data we process"),
        bullets: [
          copy("vardą, el. pašto adresą, telefono numerį, įmonės pavadinimą ir projekto aprašymą", "name, email address, phone number, company name and project description"),
          copy("pasiūlymo pasirinkimus, patvirtinimo informaciją ir projekto komunikaciją", "proposal choices, approval details and project correspondence"),
          copy("sąskaitai reikalingus rekvizitus ir mokėjimo būseną, bet ne pilnus kortelės duomenis", "invoicing details and payment status, excluding full card details"),
          copy("ribotus techninius bei reklamos šaltinio duomenis, kai tam turime teisinį pagrindą arba jūsų sutikimą", "limited technical and advertising attribution data where we have a legal basis or your consent")
        ]
      },
      {
        heading: copy("Tikslai ir teisiniai pagrindai", "Purposes and legal bases"),
        paragraphs: [
          copy("Duomenis naudojame atsakyti į užklausą, parengti pasiūlymą, sudaryti ir vykdyti susitarimą, administruoti mokėjimus bei dokumentus, užtikrinti sistemos saugumą ir vykdyti teisines prievoles.", "We use your data to respond to enquiries, prepare proposals, enter into and fulfil agreements, manage payments and documents, keep our systems secure and meet legal obligations."),
          copy("Analitikos ir rinkodaros technologijos naudojamos tik pagal jūsų slapukų pasirinkimą. Sutikimą galite bet kada pakeisti puslapio apačioje atidarę slapukų nustatymus.", "Analytics and marketing tools follow your cookie preferences. You can change your consent at any time using Cookie settings in the footer.")
        ]
      },
      {
        heading: copy("Gavėjai ir saugojimas", "Recipients and retention"),
        paragraphs: [
          copy("Duomenis pagal būtinybę gali tvarkyti prieglobos, duomenų bazės, el. pašto ir mokėjimų paslaugų teikėjai. Jiems perduodama tik paslaugai būtina informacija.", "Hosting, database, email and payment providers may process data as needed. They receive only the information necessary to provide the service."),
          copy("Duomenis saugome tiek, kiek reikia užklausai ir projektui administruoti, teisėms apginti bei taikomoms apskaitos ir kitoms prievolėms įvykdyti.", "We retain data as needed to manage enquiries and projects, protect our rights and meet accounting and other applicable obligations.")
        ]
      },
      {
        heading: copy("Jūsų teisės", "Your rights"),
        paragraphs: [
          copy(`Galite prašyti susipažinti su savo duomenimis, juos ištaisyti, apriboti tvarkymą, nesutikti su tvarkymu arba, kai taikoma, prašyti juos ištrinti. Kreipkitės adresu ${contactEmail}.`, `You can ask to access or correct your data, restrict or object to its processing or, where applicable, ask for it to be deleted. Contact ${contactEmail}.`)
        ]
      }
    ]
  },
  "/cookie-policy": {
    eyebrow: copy("STILLOAK WEB · SLAPUKAI", "STILLOAK WEB · COOKIES"),
    title: copy("Slapukų politika", "Cookie policy"),
    description: copy("Aiškiai paaiškiname, kokias slapukų kategorijas naudojame ir kaip galite valdyti savo pasirinkimą.", "The categories of cookies we use and how to manage your preferences."),
    highlights: [
      copy("Būtini slapukai veikia visada", "Essential cookies are always enabled"),
      copy("Analitika įjungiama tik gavus sutikimą", "Analytics is enabled only with your consent"),
      copy("Rinkodaros pasirinkimą galima bet kada pakeisti", "You can change your marketing preferences at any time")
    ],
    sections: [
      {
        heading: copy("Būtini slapukai", "Essential cookies"),
        paragraphs: [
          copy("Šie slapukai ir vietinė naršyklės saugykla reikalingi pagrindiniam svetainės veikimui, saugumui ir jūsų privatumo pasirinkimui išsaugoti. Jų išjungti per mūsų nustatymų langą negalima.", "These cookies and browser storage support core website functionality, security and saving your privacy choices. Our settings panel does not allow them to be disabled.")
        ]
      },
      {
        heading: copy("Analitika", "Analytics"),
        paragraphs: [
          copy("Gavus jūsų sutikimą, analitikos priemonės padeda suprasti bendrą svetainės naudojimą, lankomus puslapius ir užklausos kelią. Šie duomenys naudojami svetainei gerinti.", "With your consent, analytics tools help us understand site usage, page visits and how visitors submit enquiries. We use this information to improve the website.")
        ]
      },
      {
        heading: copy("Rinkodara", "Marketing"),
        paragraphs: [
          copy("Gavus jūsų sutikimą, rinkodaros priemonės gali padėti įvertinti reklamos rezultatus, priskirti užklausą kampanijai ir formuoti pakartotinės rinkodaros auditorijas.", "With your consent, marketing tools can measure ad performance, attribute enquiries to campaigns and build remarketing audiences.")
        ]
      },
      {
        heading: copy("Kaip pakeisti pasirinkimą", "Changing your preferences"),
        paragraphs: [
          copy("Bet kuriuo metu puslapio apačioje pasirinkite „Slapukų nustatymai“. Galite palikti tik būtinus slapukus arba atskirai įjungti analitiką ir rinkodarą.", "Open Cookie settings in the footer at any time. You can keep essential cookies only or enable analytics and marketing separately.")
        ]
      }
    ]
  },
  "/web-services-terms": {
    eyebrow: copy("STILLOAK WEB · PASLAUGŲ SĄLYGOS", "STILLOAK WEB · TERMS OF SERVICE"),
    title: copy("Paslaugų sąlygos", "Terms of service"),
    description: copy("Pasiūlymo, mokėjimų, darbų, pakeitimų ir projekto perdavimo tvarka.", "How proposals, payments, work, revisions and project handover are handled."),
    highlights: [
      copy("Kaina ir apimtis nustatomos individualiame pasiūlyme", "Price and scope are defined in your proposal"),
      copy("Užklausa pati savaime neįpareigoja pirkti", "Sending an enquiry does not commit you to buy"),
      copy("Papildomi darbai pradedami tik juos suderinus", "Additional work begins after approval")
    ],
    sections: [
      {
        heading: copy("Užklausa ir pasiūlymas", "Enquiries and proposals"),
        paragraphs: [
          copy("Svetainėje pateikta užklausa yra prašymas susisiekti ir pati savaime nesukuria pareigos pirkti. Konkreti darbų apimtis, kaina, terminas, korekcijos, mokėjimo planas ir pasiūlymo galiojimas pateikiami individualiame pasiūlyme.", "A website enquiry is a request to get in touch and does not create an obligation to buy. Your proposal sets out the scope, price, timeline, revisions, payment plan and validity period."),
          copy("Susitarimas laikomas patvirtintu klientui priėmus individualų pasiūlymą ir atlikus jame nurodytą pirmą mokėjimą, jeigu pasiūlyme nenustatyta kitaip.", "The agreement is confirmed when the customer accepts the proposal and makes the first specified payment, unless the proposal states otherwise.")
        ]
      },
      {
        heading: copy("Mokėjimai ir sąskaitos", "Payments and invoices"),
        paragraphs: [
          copy("Pagrindinis pasirinkimas yra visa projekto suma iškart. Kai tai nurodyta pasiūlyme, klientas gali pasirinkti avansą ir likutį. Tiksli suma, PVM, mokėjimo terminai ir rekvizitai pateikiami pasiūlyme bei išrašytame dokumente.", "The default payment option is to pay in full upfront. Where the proposal allows, the customer may choose a deposit and balance. The proposal and billing documents specify the amounts, VAT, due dates and payment details.")
        ]
      },
      {
        heading: copy("Darbai ir pakeitimai", "Work and revisions"),
        bullets: [
          copy("klientas sutartu laiku pateikia turinį, prieigas ir grįžtamąjį ryšį", "the customer provides content, access and feedback on time"),
          copy("teikėjas vykdo patvirtintą apimtį ir informuoja apie reikšmingus termino ar sprendimo pokyčius", "the provider delivers the agreed scope and reports significant changes to timing or approach"),
          copy("į kainą įtrauktos korekcijos nurodomos individualiame pasiūlyme", "included revisions are listed in the proposal"),
          copy("papildomi darbai atliekami tik suderinus jų kainą ir terminą", "additional work starts after the price and timeline have been agreed")
        ]
      },
      {
        heading: copy("Perdavimas ir pagalba", "Handover and support"),
        paragraphs: [
          copy("Po pilno atsiskaitymo perduodami individualiame pasiūlyme sutarti rezultatai ir prieigos. Trečiųjų šalių priemonėms, šriftams, papildiniams ar turiniui gali būti taikomos atskiros jų licencijos.", "After full payment, the deliverables and access specified in the proposal are handed over. Third-party tools, fonts, plugins and content may be subject to separate licences."),
          copy("Pastebėję su sutarta apimtimi susijusį techninį trūkumą, parašykite mums. Garantijos ar priežiūros laikotarpis, jeigu taikomas, nurodomas pasiūlyme arba perdavimo informacijoje.", "If you find a technical issue within the agreed scope, please email us. Any warranty or maintenance period is stated in the proposal or handover information.")
        ]
      },
      {
        heading: copy("Kreipiniai ir ginčai", "Complaints and disputes"),
        paragraphs: [
          copy(`Pirmiausia kreipkitės adresu ${contactEmail}. Atsakymą pateiksime raštu. Vartotojų teisės nėra ribojamos; vartotojas taip pat gali kreiptis į Valstybinę vartotojų teisių apsaugos tarnybą teisės aktuose nustatyta tvarka.`, `Contact ${contactEmail} first. We will reply in writing. Consumer rights remain in force. Consumers may also contact Lithuania's State Consumer Rights Protection Authority in accordance with applicable law.`)
        ]
      }
    ]
  },
  "/web-services-refunds": {
    eyebrow: copy("STILLOAK WEB · ATSISAKYMAS IR GRĄŽINIMAI", "STILLOAK WEB · CANCELLATION AND REFUNDS"),
    title: copy("Atsisakymas ir grąžinimai", "Cancellation and refunds"),
    description: copy("Kaip nagrinėjami projekto nutraukimo, atsisakymo ir sumokėtų lėšų grąžinimo prašymai.", "How we handle requests to terminate a project, withdraw or receive a refund."),
    highlights: [
      copy("Kiekvienas prašymas įvertinamas individualiai", "We review each request individually"),
      copy("Atsižvelgiama į jau atliktą darbų dalį", "We take completed work into account"),
      copy("Privalomos vartotojų teisės nėra ribojamos", "Mandatory consumer rights remain in force")
    ],
    sections: [
      {
        heading: copy("Prieš darbų pradžią", "Before work starts"),
        paragraphs: [
          copy(`Jeigu norite atsisakyti projekto dar nepradėjus darbų, kuo greičiau parašykite ${contactEmail}. Įvertinsime mokėjimo išlaidas, individualaus užsakymo aplinkybes ir taikomas vartotojų teises.`, `To cancel before work starts, email ${contactEmail} as soon as possible. We will review payment costs, the circumstances of the order and applicable consumer rights.`)
        ]
      },
      {
        heading: copy("Darbams prasidėjus", "Once work has started"),
        paragraphs: [
          copy("Jeigu klientas paprašo pradėti paslaugą iki galimo atsisakymo termino pabaigos, nutraukimo atveju gali tekti apmokėti proporcingai iki pranešimo suteiktą paslaugos dalį. Jau individualiai parengti ir perduoti rezultatai vertinami atskirai.", "If you request an early start before any applicable withdrawal period ends, you may owe a proportionate amount for services provided before you notified us. Bespoke deliverables already handed over are assessed separately.")
        ]
      },
      {
        heading: copy("Visiškai suteikta paslauga", "Fully performed services"),
        paragraphs: [
          copy("Kai paslauga visiškai suteikta klientui aiškiai paprašius pradėti ją teikti ir patvirtinus taikomas pasekmes, atsisakymo teisė gali nebetaikyti teisės aktuose nustatytais atvejais.", "Once the service is complete, the right of withdrawal may end in circumstances set by law if the customer explicitly requested an early start and acknowledged the applicable consequences.")
        ]
      },
      {
        heading: copy("Kaip pateikti prašymą", "Submitting a request"),
        paragraphs: [
          copy(`Parašykite ${contactEmail}, nurodykite užsakymo numerį, savo prašymą ir trumpą situacijos paaiškinimą. Atsakysime raštu ir, jei taikoma, pateiksime grąžinamos sumos apskaičiavimą.`, `Email ${contactEmail} with your order number, your request and a brief explanation. We will respond in writing and provide a refund calculation where applicable.`)
        ]
      }
    ]
  }
};

export default function LegalInfoPage({ path }: { path: string }) {
  const page = legalPages[path] || legalPages["/web-services-terms"];

  useEffect(() => {
    const title = `${page.title} | Stilloak Web`;
    setPageMetadata(title, page.description);
  }, [page, path]);

  return (
    <PublicPageShell>
      <main className="detail-page legal-info-page">
        <section className="section legal-hero">
          <a className="detail-back-link" href={localPath("/")}><ArrowLeft size={17} /> {copy("Grįžti į pradžią", "Back to home")}</a>
          <span className="detail-eyebrow">{page.eyebrow}</span>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
          <small className="legal-updated">{copy("Atnaujinta 2026 m. rugsėjo 17 d.", "Updated 17 September 2026")}</small>
        </section>

        <section className="section legal-highlight-grid" aria-label={copy("Svarbiausia informacija", "Key information")}>
          {page.highlights.map((highlight) => (
            <div key={highlight}><CheckCircle2 size={19} /><span>{highlight}</span></div>
          ))}
        </section>

        <section className="section legal-content-grid">
          {page.sections.map((section, index) => (
            <article key={section.heading}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h2>{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets ? <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul> : null}
            </article>
          ))}
        </section>

        <section className="section legal-contact-strip">
          <div>
            <span>{copy("Kilo klausimų?", "Have a question?")}</span>
            <h2>{copy("Prieš patvirtindami pasiūlymą, parašykite mums.", "Email us before accepting your proposal.")}</h2>
          </div>
          <a className="button button-primary" href={`mailto:${contactEmail}`}>
            <Mail size={18} /> {contactEmail}
          </a>
        </section>

        <section className="section legal-links-card">
          <div>
            <span>{copy("Teisinė informacija", "Legal information")}</span>
            <h2>{copy("Visa projekto informacija vienoje vietoje.", "All project information in one place.")}</h2>
          </div>
          <div className="legal-link-list">
            <a href={localPath("/web-services-details")}>{copy("Rekvizitai ", "Business details ")}<ArrowRight size={17} /></a>
            <a href={localPath("/web-services-privacy")}>{copy("Privatumo informacija ", "Privacy information ")}<ArrowRight size={17} /></a>
            <a href={localPath("/cookie-policy")}>{copy("Slapukų politika ", "Cookie policy ")}<ArrowRight size={17} /></a>
            <a href={localPath("/web-services-terms")}>{copy("Paslaugų sąlygos ", "Terms of service ")}<ArrowRight size={17} /></a>
            <a href={localPath("/web-services-refunds")}>{copy("Atsisakymas ir grąžinimai ", "Cancellation and refunds ")}<ArrowRight size={17} /></a>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
