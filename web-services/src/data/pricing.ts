// The IDs match the existing request API. Only the scope is shown to visitors.
export const websiteScopes = {
  start: { name: "Iki 3 puslapių", priceLabel: "299 €" },
  business: { name: "4–7 puslapiai", priceLabel: "599 €" },
  pro: { name: "8–15 puslapių", priceLabel: "999 €" },
  custom: { name: "Pagal poreikius", priceLabel: "Individuali kaina" }
} as const;

export type WebsiteScope = keyof typeof websiteScopes;
export const websiteScopeOptions = Object.keys(websiteScopes) as WebsiteScope[];

export const maintenancePriceLabel = "30 €/mėn.";
