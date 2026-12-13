import { copy } from "../lib/language";
import { CalendarDays, LayoutDashboard, Megaphone, PanelsTopLeft, PenTool, RefreshCw, Settings2, ShoppingBag } from "lucide-react";
import { maintenancePriceLabel, websiteScopes, type WebsiteScope } from "./pricing";

export const webServices = {
  refresh: {
    name: copy("Esamų svetainių atnaujinimas", "Website redesign"),
    title: copy("Esamų svetainių atnaujinimas", "Website redesign"),
    description: copy("Atnaujiname dizainą, turinį ir funkcijas. Įvertiname svetainės greitį bei patogumą telefone.", "We update the design, content and features and review speed and mobile usability."),
    price: "199 €",
    icon: RefreshCw
  },
  website: {
    name: copy("Verslo svetainė", "Business website"),
    title: copy("Verslo svetainės", "Business websites"),
    description: copy("Pristatykite paslaugas ir atliktus darbus. Svetainę pritaikome telefonams, paruošiame paieškai ir įdiegiame užklausų formą.", "Show your services and past work. We build for mobile, set up search basics and add an enquiry form."),
    price: websiteScopes.start.priceLabel,
    icon: PanelsTopLeft
  },
  booking: {
    name: copy("Rezervacijų sistema", "Booking system"),
    title: copy("Rezervacijų sistemos", "Booking systems"),
    description: copy("Klientai pasirenka paslaugą bei laisvą laiką ir gauna vizito patvirtinimą. Jūs valdote rezervacijas viename kalendoriuje.", "Customers choose a service and available time, then receive confirmation. You manage bookings in one calendar."),
    price: "399 €",
    icon: CalendarDays
  },
  shop: {
    name: copy("El. parduotuvė", "Online store"),
    title: copy("El. parduotuvės", "Online stores"),
    description: copy("Pirkėjai patogiai peržiūri prekes, jas įsideda į krepšelį ir atsiskaito internetu. Prekes bei užsakymus valdote vienoje vietoje.", "Customers browse products, add them to a cart and pay online. You manage products and orders in one place."),
    price: "800 €",
    icon: ShoppingBag
  },
  saas: {
    name: copy("SaaS arba klientų zona", "SaaS or client portal"),
    title: copy("SaaS ir klientų zonos", "SaaS and client portals"),
    description: copy("Kuriame klientų paskyras, valdymo skydelius ir integracijas pagal tai, kaip dirba jūsų komanda ir ko reikia klientams.", "We build customer accounts, dashboards and integrations around the way your team works and what your customers need."),
    price: "1 000 €",
    icon: LayoutDashboard
  },
  maintenance: {
    name: copy("Svetainės priežiūra", "Website maintenance"),
    title: copy("Svetainės priežiūra", "Website maintenance"),
    description: copy("Po paleidimo tikriname svetainės veikimą, diegiame techninius atnaujinimus ir pagal susitarimą atliekame smulkius turinio pakeitimus.", "After launch, we monitor your site, apply technical updates and make small content changes as agreed."),
    price: maintenancePriceLabel,
    icon: Settings2
  },
  advertising: {
    name: copy("Reklama", "Advertising"),
    title: copy("Reklama", "Advertising"),
    description: copy("Paruošiame, paleidžiame ir prižiūrime „Facebook“ bei „Instagram“ kampanijas pagal sutartą tikslą ir biudžetą.", "We set up, launch and manage Facebook and Instagram campaigns around your goals and budget."),
    price: null,
    icon: Megaphone
  },
  design: {
    name: copy("Dizaino maketai", "Design mockups"),
    title: copy("Dizaino maketai", "Design mockups"),
    description: copy("Kuriame vizualus reklamoms, socialinių tinklų įrašams ir svetainių dizaino maketus.", "We design ad creatives, social media visuals and website mockups."),
    price: null,
    icon: PenTool
  }
} as const;

export type WebService = keyof typeof webServices;
export type ProjectService = Exclude<WebService, "maintenance">;
export const webServiceOptions = Object.keys(webServices) as WebService[];

export function getServiceCardPrice(service: WebService) {
  const { price } = webServices[service];
  if (price === null) return copy("Kaina pagal užklausą", "Price on request");
  return service === "maintenance" ? price : copy(`nuo ${price}`, `from ${price}`);
}

export type ServiceSelection = {
  service: WebService;
  industry?: string;
  message?: string;
};

export function getPriceLabel(service: WebService, scope: WebsiteScope) {
  if (service !== "website") return getServiceCardPrice(service);
  const price = websiteScopes[scope].priceLabel;
  return scope === "custom" ? price : copy(`nuo ${price}`, `from ${price}`);
}
