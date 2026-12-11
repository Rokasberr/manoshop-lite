// The IDs match the existing request API. Only the scope is shown to visitors.
export const websiteScopes = {
  start: { name: "Iki 3 puslapių", startingPrice: 299 },
  business: { name: "4–7 puslapiai", startingPrice: 599 },
  pro: { name: "8–15 puslapių", startingPrice: 999 },
  custom: { name: "Pagal poreikius", startingPrice: null }
} as const;

export type WebsiteScope = keyof typeof websiteScopes;
export const websiteScopeOptions = Object.keys(websiteScopes) as WebsiteScope[];

const euroFormatter = new Intl.NumberFormat("lt-LT", { maximumFractionDigits: 2 });
export const formatEuro = (amount: number) => `${euroFormatter.format(amount)} €`;

export const maintenancePrice = 30;
export const maintenancePriceLabel = `${formatEuro(maintenancePrice)}/mėn.`;

const budgetRanges = [
  { max: 1000, label: "Iki 1 000 €" },
  { max: 2500, label: "1 000-2 500 €" },
  { max: 5000, label: "2 500-5 000 €" },
  { max: Infinity, label: "5 000 €+" }
] as const;

export const budgetOptions = ["Dar nežinau", ...budgetRanges.map(range => range.label)];
export const getBudgetRange = (budget: number) => budgetRanges.find(range => budget <= range.max)?.label;
