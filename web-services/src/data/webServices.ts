import { CalendarDays, LayoutDashboard, PanelsTopLeft, RefreshCw, Settings2, ShoppingBag } from "lucide-react";
import { formatEuro, maintenancePrice, maintenancePriceLabel, websiteScopes, type WebsiteScope } from "./pricing";

export const webServices = {
  refresh: {
    name: "Esamų svetainių atnaujinimas",
    title: "Esamų svetainių atnaujinimas",
    description: "Atnaujiname dizainą, turinį ir funkcijas. Įvertiname svetainės greitį bei patogumą telefone.",
    startingPrice: 199,
    icon: RefreshCw
  },
  website: {
    name: "Verslo svetainė",
    title: "Verslo svetainės",
    description: "Pristatykite paslaugas ir atliktus darbus. Svetainę pritaikome telefonams, paruošiame paieškai ir įdiegiame užklausų formą.",
    startingPrice: websiteScopes.start.startingPrice,
    icon: PanelsTopLeft
  },
  booking: {
    name: "Rezervacijų sistema",
    title: "Rezervacijų sistemos",
    description: "Klientai pasirenka paslaugą bei laisvą laiką ir gauna vizito patvirtinimą. Jūs valdote rezervacijas viename kalendoriuje.",
    startingPrice: 399,
    icon: CalendarDays
  },
  shop: {
    name: "El. parduotuvė",
    title: "El. parduotuvės",
    description: "Pirkėjai patogiai peržiūri prekes, jas įsideda į krepšelį ir atsiskaito internetu. Prekes bei užsakymus valdote vienoje vietoje.",
    startingPrice: 800,
    icon: ShoppingBag
  },
  saas: {
    name: "SaaS arba klientų zona",
    title: "SaaS ir klientų zonos",
    description: "Kuriame klientų paskyras, valdymo skydelius ir integracijas pagal tai, kaip dirba jūsų komanda ir ko reikia klientams.",
    startingPrice: 1000,
    icon: LayoutDashboard
  },
  maintenance: {
    name: "Svetainės priežiūra",
    title: "Svetainės priežiūra",
    description: "Po paleidimo tikriname svetainės veikimą, diegiame techninius atnaujinimus ir pagal susitarimą atliekame smulkius turinio pakeitimus.",
    startingPrice: maintenancePrice,
    icon: Settings2
  }
} as const;

export type WebService = keyof typeof webServices;
export type ProjectService = Exclude<WebService, "maintenance">;
export const webServiceOptions = Object.keys(webServices) as WebService[];

export type ServiceSelection = {
  service: WebService;
  scope?: WebsiteScope;
  budget?: string;
  industry?: string;
  message?: string;
};

export function getStartingPrice(service: WebService, scope: WebsiteScope) {
  return service === "website" ? websiteScopes[scope].startingPrice : webServices[service].startingPrice;
}

export function getPriceLabel(service: WebService, scope: WebsiteScope) {
  if (service === "maintenance") return maintenancePriceLabel;
  const price = getStartingPrice(service, scope);
  return price === null ? "Individuali kaina" : `nuo ${formatEuro(price)}`;
}
