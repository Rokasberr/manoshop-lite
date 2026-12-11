import { copy } from "../lib/language";
// The IDs match the existing request API. Only the scope is shown to visitors.
export const websiteScopes = {
  start: { name: copy("Iki 3 puslapių", "Up to 3 pages"), priceLabel: "299 €" },
  business: { name: copy("4–7 puslapiai", "4–7 pages"), priceLabel: "599 €" },
  pro: { name: copy("8–15 puslapių", "8–15 pages"), priceLabel: "999 €" },
  custom: { name: copy("Pagal poreikius", "Custom scope"), priceLabel: copy("Individuali kaina", "Custom quote") }
} as const;

export type WebsiteScope = keyof typeof websiteScopes;
export const websiteScopeOptions = Object.keys(websiteScopes) as WebsiteScope[];

export const maintenancePriceLabel = copy("30 €/mėn.", "€30/month");
