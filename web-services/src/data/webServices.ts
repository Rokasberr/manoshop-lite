import { CalendarDays, LayoutDashboard, PanelsTopLeft, RefreshCw, Settings2, ShoppingBag } from "lucide-react";
import { formatEuro, maintenancePriceLabel, websiteScopes, type WebsiteScope } from "./pricing";

import serviceCatalog from "./serviceCatalog.json";

export const webServices = {
  refresh: { ...serviceCatalog.services.refresh, icon: RefreshCw },
  website: { ...serviceCatalog.services.website, startingPrice: websiteScopes.start.startingPrice, icon: PanelsTopLeft },
  booking: { ...serviceCatalog.services.booking, icon: CalendarDays },
  shop: { ...serviceCatalog.services.shop, icon: ShoppingBag },
  saas: { ...serviceCatalog.services.saas, icon: LayoutDashboard },
  maintenance: { ...serviceCatalog.services.maintenance, icon: Settings2 },
} as const;

export type WebService = keyof typeof webServices;
export type ProjectService = Exclude<WebService, "maintenance">;
export const webServiceOptions = Object.keys(webServices) as WebService[];

export type ServiceSelection = {
  service: WebService;
  scope?: WebsiteScope;
  budget?: string;
  maintenance?: boolean;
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
