import { copy, localPath, setPageMetadata } from "./lib/language";
import { ArrowLeft, ArrowRight, Check, ExternalLink } from "lucide-react";
import { useEffect } from "react";
import PublicPageShell from "./components/PublicPageShell";

type Project = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  accent: string;
  highlights: string[];
  sections: Array<{ title: string; text: string }>;
};

const projects: Record<string, Project> = {
  "/projects/stilloak-studio": {
    eyebrow: copy("STILLOAK STUDIO · ATVEJO ANALIZĖ", "STILLOAK STUDIO · CASE STUDY"),
    title: copy("Skaitmeninė sistema, kuri sujungia paslaugas ir kliento kelią.", "A digital platform that connects services with the customer journey."),
    description:
      copy("Stilloak Studio projektas parodo, kaip vientisas dizainas, aiški paslaugų struktūra ir privati kliento erdvė gali veikti kaip viena verslo sistema.", "Stilloak Studio shows how a consistent design, clear service structure and private client area can work as one business platform."),
    image: "/stilloak-premium-hero.webp",
    imageAlt: copy("Stilloak Studio premium svetainės kryptis nešiojamame kompiuteryje", "Stilloak Studio website on a laptop"),
    accent: copy("Premium verslo sistema", "Premium business platform"),
    highlights: [copy("Aiški paslaugų struktūra", "Clear service structure"), copy("Privati projekto erdvė", "Private project area"), copy("Mokėjimų ir dokumentų kelias", "Payments and documents")],
    sections: [
      { title: copy("Tikslas", "Goal"), text: copy("Sukurti profesionalų kelią nuo pirmo apsilankymo iki užklausos, pasiūlymo, mokėjimo ir projekto perdavimo.", "Create a clear journey from the first visit through enquiry, proposal, payment and project handover.") },
      { title: copy("Sprendimas", "Solution"), text: copy("Vieninga vizualinė sistema, aiškios paslaugų kryptys ir klientui suprantama projekto eiga vienoje vietoje.", "A consistent design, clear service categories and an easy way for customers to track their projects.") },
      { title: copy("Vertė", "Value"), text: copy("Mažiau padrikų laiškų, aiškesnis sprendimo priėmimas ir nuoseklus prekės ženklo įvaizdis kiekviename etape.", "Fewer scattered emails, clearer decisions and a consistent brand throughout the project.") }
    ]
  },
  "/demo/auto-detailing": {
    eyebrow: copy("KONCEPCINIS DEMONSTRACINIS PROJEKTAS", "CONCEPT DEMO"),
    title: copy("Northline Detailing — preciziškas įvaizdis automobilių priežiūrai.", "Northline Detailing — a precise look for automotive care."),
    description:
      copy("Tamsi, techniška ir vizualiai stipri svetainės kryptis detailing studijai, kuriai svarbus pasitikėjimas, darbų kokybė ir greitas rezervacijos kelias.", "A dark, technical design for a detailing studio focused on trust, quality and easy booking."),
    image: "/stilloak-direction-technology-v2.webp",
    imageAlt: copy("Tamsi premium technologinė svetainės kryptis", "Dark, technical website design"),
    accent: "Dark performance",
    highlights: [copy("Paslaugų paketai", "Service packages"), copy("Darbų galerija", "Work gallery"), copy("Greita rezervacijos užklausa", "Quick booking enquiry")],
    sections: [
      { title: copy("Pozicija", "Positioning"), text: copy("Premium priežiūra, pristatoma ne kaip dar viena paslauga, o kaip preciziškas automobilio išvaizdos atnaujinimas.", "High-end detailing presented as a precise restoration of the car's appearance.") },
      { title: copy("Struktūra", "Structure"), text: copy("Aiškūs paketai, darbų pavyzdžiai, pasitikėjimo argumentai ir ryškus kelias į rezervaciją.", "Clear packages, work examples, trust signals and a visible route to booking.") },
      { title: copy("Mobilus kelias", "Mobile experience"), text: copy("Trumpas turinys, greitai pasiekiami kontaktai ir patogus veiksmas klientui, kuris naršo telefonu.", "Concise content, easy-to-find contact details and a simple next step for mobile visitors.") }
    ]
  },
  "/demo/beauty-studio": {
    eyebrow: copy("KONCEPCINIS DEMONSTRACINIS PROJEKTAS", "CONCEPT DEMO"),
    title: copy("Élan Beauty — rami premium patirtis grožio studijai.", "Élan Beauty — a calm, refined experience for a beauty studio."),
    description:
      copy("Šviesi redakcinė kryptis su subtilia spalvų palete, aiškiu paslaugų pateikimu ir rezervacijos akcentu.", "A light editorial design with muted colours, clear service information and a focus on booking."),
    image: "/stilloak-direction-editorial.webp",
    imageAlt: copy("Šviesi redakcinė premium svetainės kryptis", "Light editorial website design"),
    accent: "Soft luxury",
    highlights: [copy("Paslaugų kategorijos", "Service categories"), copy("Kainų pateikimas", "Price display"), copy("Vizito rezervacija", "Appointment booking")],
    sections: [
      { title: copy("Emocija", "Atmosphere"), text: copy("Daug erdvės, švelni tipografija ir ramus ritmas padeda sukurti pasitikėjimą dar prieš vizitą.", "Generous space, soft typography and a calm layout build trust ahead of the visit.") },
      { title: copy("Aiškumas", "Clarity"), text: copy("Paslaugos ir kainos išdėstomos taip, kad lankytojui nereikėtų ieškoti svarbiausios informacijos.", "Services and pricing are easy to find at a glance.") },
      { title: copy("Veiksmas", "Next step"), text: copy("Rezervacijos kelias išlieka matomas, tačiau neužgožia estetikos ir prekės ženklo charakterio.", "The booking option stays visible and fits naturally into the design.") }
    ]
  },
  "/demo/home-services": {
    eyebrow: copy("KONCEPCINIS DEMONSTRACINIS PROJEKTAS", "CONCEPT DEMO"),
    title: copy("Nordcraft Home — aiški svetainė patikimam namų paslaugų verslui.", "Nordcraft Home — a clear website for a home services business."),
    description:
      copy("Šilta architektūrinė kryptis paslaugų verslui, kuriam reikia aiškiai pristatyti darbus, aptarnaujamą teritoriją ir užklausos procesą.", "A warm architectural design that shows completed work, areas served and how to request a quote."),
    image: "/stilloak-direction-architecture-v2.webp",
    imageAlt: copy("Šviesi architektūrinė svetainės kryptis", "Light architectural website design"),
    accent: "Warm architecture",
    highlights: [copy("Paslaugų geografija", "Areas served"), copy("Atliktų darbų pristatymas", "Completed projects"), copy("Greita kainos užklausa", "Quick quote request")],
    sections: [
      { title: copy("Pasitikėjimas", "Trust"), text: copy("Realistiška darbų prezentacija, aiškūs procesai ir konkretūs kontaktiniai veiksmai padeda sumažinti kliento abejones.", "Showing real work, explaining the process and making contact easy gives customers confidence.") },
      { title: copy("Pasiūlymas", "Offer"), text: copy("Kiekviena paslauga paaiškinama trumpai, o lankytojas lengvai supranta, ką pateikti kainos pasiūlymui.", "Each service is explained briefly, with clear instructions on what to include in a quote request.") },
      { title: copy("Augimas", "Growth"), text: copy("Struktūra paruošta plėsti paslaugų puslapius ir organinį matomumą skirtinguose miestuose.", "The site structure supports additional service pages and organic visibility in more cities.") }
    ]
  }
};

export default function PortfolioDetailPage({ path }: { path: string }) {
  const project = projects[path];

  useEffect(() => {
    setPageMetadata(`${project.title} | Stilloak Web`, project.description);
  }, [path, project]);

  return (
    <PublicPageShell>
      <main className="detail-page">
        <section className="detail-hero section">
          <div className="detail-hero-copy">
            <a className="detail-back-link" href={localPath("/#portfolio")}><ArrowLeft size={17} /> {copy("Grįžti į pavyzdžius", "Back to our work")}</a>
            <span className="detail-eyebrow">{project.eyebrow}</span>
            <h1>{project.title}</h1>
            <p>{project.description}</p>
            <div className="detail-actions">
              <a className="button button-primary" href={localPath("/#kontaktai")}>{copy("Aptarti panašų projektą ", "Discuss a similar project ")}<ArrowRight size={18} /></a>
              <a className="button button-secondary" href="mailto:labas@stilloak-studio.com">{copy("Parašyti el. paštu ", "Email us ")}<ExternalLink size={17} /></a>
            </div>
          </div>
          <div className="detail-hero-media">
            <img src={project.image} alt={project.imageAlt} width="1600" height="900" />
            <span>{project.accent}</span>
          </div>
        </section>

        <section className="section detail-highlights" aria-label={copy("Projekto kryptys", "Project highlights")}>
          {project.highlights.map((item) => <div key={item}><Check size={18} /><span>{item}</span></div>)}
        </section>

        <section className="section detail-sections">
          {project.sections.map((section, index) => (
            <article key={section.title}>
              <span>0{index + 1}</span>
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </article>
          ))}
        </section>

        <section className="section detail-cta">
          <div>
            <span>{copy("Jūsų verslui pritaikyta kryptis", "A design shaped around your business")}</span>
            <h2>{copy("Sukurkime svetainę, kuri atrodo profesionaliai ir veda klientą į veiksmą.", "Let's build a professional website that helps customers take the next step.")}</h2>
          </div>
          <a className="button button-primary" href={localPath("/#kontaktai")}>{copy("Gauti pasiūlymą ", "Get a quote ")}<ArrowRight size={18} /></a>
        </section>
      </main>
    </PublicPageShell>
  );
}
