import { CalendarDays, LayoutDashboard, PanelsTopLeft, RefreshCw, Settings2, ShoppingBag } from "lucide-react";
import { maintenancePriceLabel, websiteScopes, type WebsiteScope } from "./pricing";

export const webServices = {
  refresh: {
    name: "Esamų svetainių atnaujinimas",
    title: "Esamų svetainių atnaujinimas",
    description: "Atnaujiname dizainą, turinį ir funkcijas. Įvertiname svetainės greitį bei patogumą telefone.",
    price: "199 €",
    icon: RefreshCw
  },
  website: {
    name: "Verslo svetainė",
    title: "Verslo svetainės",
    description: "Pristatykite paslaugas ir atliktus darbus. Svetainę pritaikome telefonams, paruošiame paieškai ir įdiegiame užklausų formą.",
    price: websiteScopes.start.priceLabel,
    icon: PanelsTopLeft
  },
  booking: {
    name: "Rezervacijų sistema",
    title: "Rezervacijų sistemos",
    description: "Klientai pasirenka paslaugą bei laisvą laiką ir gauna vizito patvirtinimą. Jūs valdote rezervacijas viename kalendoriuje.",
    price: "399 €",
    icon: CalendarDays
  },
  shop: {
    name: "El. parduotuvė",
    title: "El. parduotuvės",
    description: "Pirkėjai patogiai peržiūri prekes, jas įsideda į krepšelį ir atsiskaito internetu. Prekes bei užsakymus valdote vienoje vietoje.",
    price: "800 €",
    icon: ShoppingBag
  },
  saas: {
    name: "SaaS arba klientų zona",
    title: "SaaS ir klientų zonos",
    description: "Kuriame klientų paskyras, valdymo skydelius ir integracijas pagal tai, kaip dirba jūsų komanda ir ko reikia klientams.",
    price: "1 000 €",
    icon: LayoutDashboard
  },
  maintenance: {
    name: "Svetainės priežiūra",
    title: "Svetainės priežiūra",
    description: "Po paleidimo tikriname svetainės veikimą, diegiame techninius atnaujinimus ir pagal susitarimą atliekame smulkius turinio pakeitimus.",
    price: maintenancePriceLabel,
    icon: Settings2
  }
} as const;

export type WebService = keyof typeof webServices;
export type ProjectService = Exclude<WebService, "maintenance">;
export const webServiceOptions = Object.keys(webServices) as WebService[];

export type ServiceSelection = {
  service: WebService;
  scope?: WebsiteScope;
  industry?: string;
  message?: string;
};

export function getPriceLabel(service: WebService, scope: WebsiteScope) {
  const price = service === "website" ? websiteScopes[scope].priceLabel : webServices[service].price;
  return service === "maintenance" || (service === "website" && scope === "custom") ? price : `nuo ${price}`;
}
