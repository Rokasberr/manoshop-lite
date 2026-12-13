import { copy } from "../lib/language";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, BriefcaseBusiness, Calculator, Fence, Flower2, Hammer, HardHat, PawPrint,
  Pause, Plane, Play, Scale, Scissors, Smile, Trees, Truck, UtensilsCrossed, Wrench
} from "lucide-react";
import { webServices, webServiceOptions, type WebService, type ProjectService, type ServiceSelection } from "../data/webServices";

const industries = [
  { label: copy("Autoservisams", "Auto repair shops"), icon: Wrench, service: "booking", description: copy("Parodykite paslaugas ir leiskite vairuotojams rezervuoti apsilankymą internetu.", "Show your services and let drivers book online.") },
  { label: copy("Grožio salonams", "Beauty salons"), icon: Scissors, service: "booking", description: copy("Pateikite paslaugas ir kainas, o klientams leiskite pasirinkti specialistą ir laisvą vizito laiką.", "List your services and prices and let clients choose a specialist and appointment time.") },
  { label: copy("Restoranams", "Restaurants"), icon: UtensilsCrossed, service: "booking", description: copy("Pateikite meniu, darbo laiką ir staliukų rezervaciją vienoje vietoje.", "Put your menu, opening hours and table bookings in one place.") },
  { label: copy("Paslaugų verslui", "Service businesses"), icon: BriefcaseBusiness, service: "website", description: copy("Aiškiai pristatykite, ką siūlote, ir suteikite klientams patogų būdą pateikti užklausą.", "Explain what you offer and make it easy for customers to enquire.") },
  { label: copy("Meistrams", "Tradespeople"), icon: Hammer, service: "website", description: copy("Rodykite atliktus darbus, aptarnaujamą teritoriją ir priimkite užklausas dėl naujų darbų.", "Show your previous work and coverage area and receive enquiries about new jobs.") },
  { label: copy("Statybininkams", "Construction firms"), icon: HardHat, service: "website", description: copy("Pristatykite paslaugas ir įgyvendintus objektus. Klientai galės pateikti užklausą dėl sąmatos.", "Present your services and completed projects and let customers request a quote.") },
  { label: copy("Odontologams", "Dentists"), icon: Smile, service: "booking", description: copy("Pristatykite specialistus ir paslaugas, o pacientams suteikite galimybę užsiregistruoti vizitui.", "Introduce your specialists and services and let patients book an appointment.") },
  { label: copy("Veterinarams", "Vets"), icon: PawPrint, service: "booking", description: copy("Aiškiai pateikite klinikos paslaugas, darbo laiką ir registraciją vizitui.", "Make it easy to find your clinic's services, opening hours and appointment booking.") },
  { label: copy("Kelionių organizatoriams", "Tour operators"), icon: Plane, service: "website", description: copy("Skelbkite kelionių maršrutus, datas ir kainas bei rinkite užklausas dėl vietų.", "Publish itineraries, dates and prices and collect enquiries about availability.") },
  { label: copy("Terasų meistrams", "Deck builders"), icon: Fence, service: "website", description: copy("Parodykite terasų pavyzdžius, medžiagas ir pasiūlykite užklausos formą sąmatai gauti.", "Show completed decks and material options and provide a quote request form.") },
  { label: copy("Advokatams", "Law firms"), icon: Scale, service: "website", description: copy("Pristatykite praktikos sritis ir specialistus bei suteikite aiškų būdą susisiekti.", "Present your practice areas and team and give clients a clear way to get in touch.") },
  { label: copy("Transporto įmonėms", "Transport companies"), icon: Truck, service: "website", description: copy("Aprašykite vežimo paslaugas ir priimkite užklausas su maršruto bei krovinio informacija.", "Describe your services and collect enquiries with route and cargo details.") },
  { label: copy("Buhalteriams", "Accountants"), icon: Calculator, service: "website", description: copy("Paaiškinkite apskaitos paslaugas ir leiskite įmonėms pateikti užklausą dėl pasiūlymo.", "Explain your accounting services and let businesses request a quote.") },
  { label: copy("Sodyboms", "Country retreats"), icon: Trees, service: "booking", description: copy("Parodykite erdves, nakvynės galimybes ir klientams aktualias laisvas datas.", "Show your venue, accommodation options and available dates.") },
  { label: copy("Gėlių salonams", "Florists"), icon: Flower2, service: "shop", description: copy("Sukelkite puokščių katalogą ir priimkite užsakymus atsiėmimui arba pristatymui.", "Publish your bouquet catalogue and accept orders for pickup or delivery.") }
] satisfies { label: string; icon: typeof Wrench; service: ProjectService; description: string }[];

type Props = { onSelect: (selection: ServiceSelection) => void };

export function IndustrySection({ onSelect }: Props) {
  const [selected, setSelected] = useState<(typeof industries)[number]>();

  return (
    <section className="cinema-industries cinema-wrap" aria-labelledby="industries-title">
      <h2 id="industries-title">{copy("Svetainės pagal jūsų veiklą", "Websites by industry")}</h2>
      <IndustryChoices selected={selected} onChoose={setSelected} />
      <div aria-live="polite">
        {selected && (
          <div className="cinema-industry-detail">
            <p>{selected.description}</p>
            <div className="cinema-industry-actions">
              {selected.icon === Scissors && <a className="cinema-text-link" href="#portfolio">{copy("Žiūrėti salono svetainę", "View the salon website")}</a>}
              <button
                type="button"
                className="cinema-text-link"
                onClick={() => onSelect({ service: selected.service, industry: selected.label })}
              >
                {copy("Pildyti užklausą ", "Send an enquiry ")}<ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

type Industry = (typeof industries)[number];

function IndustryChoices({ selected, onChoose }: {
  selected: Industry | undefined;
  onChoose: (industry: Industry) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const resumeAfter = useRef(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopMotion = (event: MediaQueryListEvent) => {
      if (event.matches) setPlaying(false);
    };
    preference.addEventListener("change", stopMotion);
    return () => preference.removeEventListener("change", stopMotion);
  }, []);

  useEffect(() => {
    const viewport = scroller.current;
    const firstGroup = viewport?.firstElementChild;
    if (!playing || !viewport || !firstGroup) return;

    const hover = window.matchMedia("(hover: hover)");
    let frame = 0;
    let previous = 0;
    let fraction = 0;
    const animate = (time: number) => {
      const elapsed = Math.min(time - (previous || time), 50);
      previous = time;
      if (time >= resumeAfter.current && !viewport.matches(":focus-within") &&
          !(hover.matches && viewport.matches(":hover"))) {
        fraction += elapsed * 0.036;
        const step = Math.floor(fraction);
        fraction -= step;
        if (step) {
          const cycle = firstGroup.getBoundingClientRect().width;
          const next = viewport.scrollLeft - step;
          viewport.scrollLeft = next < 0 ? next + cycle : next;
        }
      }
      frame = requestAnimationFrame(animate);
    };

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(animate);
    });
    observer.observe(viewport);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  const pauseForInteraction = () => {
    resumeAfter.current = performance.now() + 1800;
  };

  return (
    <>
      <div className="cinema-industry-carousel" ref={scroller}
        onPointerDown={pauseForInteraction} onTouchMove={pauseForInteraction} onWheel={pauseForInteraction}>
        {[false, true].map((repeat) => (
          <ul className="cinema-industry-choices" key={String(repeat)} aria-hidden={repeat || undefined}>
            {industries.map((industry) => (
              <li key={industry.label}>
                <button type="button" aria-pressed={selected === industry} tabIndex={repeat ? -1 : undefined}
                  onMouseDown={(event) => { if (repeat) event.preventDefault(); }}
                  onClick={() => onChoose(industry)}>
                  <industry.icon size={23} aria-hidden="true" />
                  <span>{industry.label}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <button className="cinema-industry-play cinema-text-link" type="button" onClick={() => setPlaying(!playing)}>
        {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        {playing ? copy("Pristabdyti", "Pause") : copy("Paleisti", "Play")}
      </button>
    </>
  );
}

const serviceBenefits = {
  refresh: copy("Atnaujinkite dizainą ir palengvinkite naudojimą telefonu.", "Refresh your design and make your site easier to use on mobile."),
  website: copy("Pristatykite paslaugas ir rinkite klientų užklausas.", "Present your services and collect customer enquiries."),
  booking: copy("Leiskite klientams patiems išsirinkti laisvą laiką.", "Let customers pick an available time themselves."),
  shop: copy("Priimkite užsakymus ir mokėjimus internetu.", "Accept orders and payments online."),
  saas: copy("Suteikite klientams paskyras ir prieigą prie jų duomenų.", "Give customers accounts and access to their data."),
  maintenance: copy("Pasirūpinsime atnaujinimais ir smulkiais turinio pakeitimais.", "We handle updates and small content changes.")
} satisfies Record<WebService, string>;

export function ServicesSection({ onSelect }: Props) {
  return (
    <section id="paslaugos" className="cinema-paper" aria-labelledby="services-title">
      <div className="cinema-wrap cinema-section">
        <div className="cinema-section-intro" data-reveal>
          <h2 id="services-title">{copy("Paslaugos ir kainos", "Services and pricing")}</h2>
          <p>{copy("Tikslią projekto kainą pateiksime įvertinę svetainės funkcijas ir darbų apimtį.", "We'll quote a price after reviewing the features and scope of your project.")}</p>
        </div>
        <div id="kainos" className="cinema-pricing" data-reveal>
          <ul aria-label={copy("Paslaugos ir kainos", "Services and pricing")}>
            {webServiceOptions.map((id) => {
              const service = webServices[id];

              return (
                <li key={id}>
                  <button type="button" aria-labelledby={`service-${id}-title service-${id}-price`}
                    aria-describedby={`service-${id}-benefit`} onClick={() => onSelect({ service: id })}>
                    <span className="cinema-service-icon"><service.icon size={22} aria-hidden="true" /></span>
                    <span id={`service-${id}-title`} className="cinema-service-title">{service.title}</span>
                    <span id={`service-${id}-benefit`} className="cinema-service-benefit">{serviceBenefits[id]}</span>
                    <span className="cinema-service-footer">
                      <strong id={`service-${id}-price`}>{id === "maintenance" ? service.price : `nuo ${service.price}`}</strong>
                      <ArrowRight size={19} aria-hidden="true" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
