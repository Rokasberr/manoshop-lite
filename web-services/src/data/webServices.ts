import { CalendarDays, LayoutDashboard, PanelsTopLeft, ShoppingBag } from "lucide-react";
import { maintenancePriceLabel, websiteScopes, type WebsiteScope } from "./pricing";

export const projectServices = {
  website: {
    name: "Verslo svetainė",
    title: "Verslo svetainės",
    description: "Paslaugų pristatymas, darbų galerija, užklausų forma ir SEO pagrindai.",
    icon: PanelsTopLeft
  },
  booking: {
    name: "Rezervacijų sistema",
    title: "Rezervacijų sistemos",
    description: "Paslaugos, laisvi laikai ir vizito patvirtinimas vienoje vietoje.",
    icon: CalendarDays
  },
  shop: {
    name: "El. parduotuvė",
    title: "El. parduotuvės",
    description: "Prekių katalogas, krepšelis, atsiskaitymas ir užsakymų valdymas.",
    icon: ShoppingBag
  },
  saas: {
    name: "SaaS arba klientų zona",
    title: "SaaS ir klientų zonos",
    description: "Klientų paskyros, individualūs valdymo skydeliai ir integracijos.",
    icon: LayoutDashboard
  }
} as const;

export type ProjectService = keyof typeof projectServices;
export type WebService = ProjectService | "maintenance";
export const projectServiceOptions = Object.keys(projectServices) as ProjectService[];

export type ServiceSelection = {
  service: WebService;
  scope?: WebsiteScope;
  industry?: string;
  maintenance?: boolean;
};

export function getServiceName(service: WebService) {
  return service === "maintenance" ? "Svetainės priežiūra" : projectServices[service].name;
}

export function getPriceLabel(service: WebService, scope: WebsiteScope) {
  if (service === "maintenance") return maintenancePriceLabel;
  if (service === "website" && scope !== "custom") return `nuo ${websiteScopes[scope].priceLabel}`;
  return websiteScopes.custom.priceLabel;
}
