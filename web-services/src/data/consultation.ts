import { industries } from "./industries";
import type { WebsiteScope } from "./pricing";
import type { WebService } from "./webServices";

const additionalIndustries = [
  { id: "taxi", match: /taksi|taxi|pavezej/, label: "Taksi ir keleivių vežimui", service: "website", description: "Parodykite aptarnaujamus miestus, populiarius maršrutus ir tarifus. Pridėkite skambinimo mygtuką bei išankstinio pervežimo užklausą." },
  { id: "real-estate", match: /nekilnojama|\bnt\b|broker|butu pardav/, label: "Nekilnojamajam turtui", service: "website", description: "Pateikite objektus su nuotraukomis, kaina ir vieta. Prie kiekvieno objekto pridėkite užklausą dėl apžiūros." }
] as const;

const industryChoices = [...additionalIndustries, ...industries];
type Industry = (typeof industryChoices)[number];

const specificNeeds: [WebService, RegExp][] = [
  ["refresh", /atnaujin|perdary|perkur|redizain|sena svetain|letai veik|redesign/],
  ["maintenance", /prieziur|gedim|technin.*palaik|maintenance/],
  ["saas", /saas|paskyr|skydel|klient.*zon|savitarn|prisijung|dashboard/],
  ["shop", /parduotuv|krepsel|e[ .-]?(komerc|commerce)|parduo.*prek|prekiu katalog/],
  ["booking", /rezerv|vizit|laisv.*laik|registracij|uzsiras|patog.*valand|booking/]
];

export const serviceDetails = {
  refresh: "Apimtį lemia esamų puslapių skaičius, turinio perkėlimas ir funkcijos, kurias reikia sutvarkyti ar pridėti.",
  website: "Kainą lemia puslapių skaičius, turinio paruošimas ir papildomos funkcijos.",
  booking: "Kainą lemia specialistų ir kalendorių skaičius, priminimai bei integracijos, pvz., avanso mokėjimai.",
  shop: "Kainą lemia katalogo dydis, mokėjimo ir pristatymo būdai bei prekių importas.",
  saas: "Kainą lemia naudotojų rolės, valdymo funkcijos ir integracijos su jūsų sistemomis.",
  maintenance: "Sutarsime, kokius turinio ir techninius darbus įtraukti į mėnesinę priežiūrą."
} satisfies Record<WebService, string>;

export const serviceRequirements = {
  refresh: { question: "Ką svarbiausia atnaujinti?", options: ["Dizainą", "Patogumą telefone", "Svetainės greitį", "Turinį ir struktūrą"] },
  website: { question: "Ko reikėtų svetainėje?", options: ["Paslaugų ir kainų", "Darbų galerijos", "Užklausos formos", "Kelių kalbų"] },
  booking: { question: "Kaip turėtų veikti rezervacija?", options: ["Paslaugos ir laiko pasirinkimas", "Keli specialistai", "Esama rezervacijų sistema", "Avanso mokėjimai"] },
  shop: { question: "Ko reikėtų el. parduotuvėje?", options: ["Mokėjimai internetu", "Prekių importas", "Pristatymo būdai", "Atsiėmimas vietoje"] },
  saas: { question: "Kam būtų skirta sistema?", options: ["Klientų paskyros", "Komandos valdymo skydelis", "Ataskaitos", "Sistemų integracijos"] },
  maintenance: { question: "Kokios priežiūros reikėtų?", options: ["Techniniai atnaujinimai", "Turinio pakeitimai", "Veikimo patikra"] }
} as const satisfies Record<WebService, { question: string; options: readonly string[] }>;

export type Recommendation = { industry?: Industry; service?: WebService; catalog: boolean; scope?: WebsiteScope };

function scopeForPages(pages: number): WebsiteScope {
  if (pages <= 3) return "start";
  if (pages <= 7) return "business";
  if (pages <= 15) return "pro";
  return "custom";
}

export function findProjectBudget(message: string) {
  const request = message.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const amount = request.match(/(?:biudzet[a-z]*|galiu skirti|skiriu|galiu isleisti)\s*(?:[:–-]\s*)?(?:iki\s+)?(\d{1,3}(?:[ .\u00a0\u202f]\d{3})+|\d+)(?![\d,.]|\s*puslap)/)?.[1] ??
    request.match(/\biki\s+(\d{1,3}(?:[ .\u00a0\u202f]\d{3})+|\d+)\s*(?:€|eur)/)?.[1];
  if (!amount) return undefined;
  const budget = Number(amount.replace(/[^\d]/g, ""));
  return validProjectBudget(budget);
}

export function validProjectBudget(value: number) {
  return Number.isInteger(value) && value > 0 && value <= 999999 ? value : undefined;
}

export function getConsultation(message: string, previous?: Recommendation): Recommendation {
  const request = message.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const matchedIndustry = industryChoices.find(item => item.id !== "beauty" && item.match.test(request)) ??
    industryChoices.find(item => item.match.test(request));
  const industry = matchedIndustry ?? previous?.industry;
  const explicitService = specificNeeds.find(([, match]) => match.test(request))?.[0];
  const wantsWebsite = /svetain|puslap|paslaug.*pristat|website|landing page/.test(request);
  const wantsNewWebsite = /nauj.*svetain|svetain.*nuo nulio|paprast.*svetain/.test(request);
  const wantsPrices = /kain|biudzet|ikain|price|cost/.test(request);
  const wantsCatalog = /paslaug|ka siul|ka kuriat|kainorast/.test(request);
  const wantsAllPrices = /vis[a-z]* (jusu )?(kain|paslaug)|kainorast/.test(request);
  const service = explicitService ?? (wantsNewWebsite ? "website" : undefined) ??
    matchedIndustry?.service ?? previous?.service ?? (wantsWebsite ? "website" : undefined);
  const catalog = wantsAllPrices || (!service && (wantsPrices || wantsCatalog));

  const pageCount = Number(request.match(/\b(\d+)\s*puslap/)?.[1]);
  const scope = service === "website" && pageCount > 0 ? scopeForPages(pageCount) : undefined;

  return { industry, service: catalog ? undefined : service, catalog, scope };
}
