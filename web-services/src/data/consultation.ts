import { industries } from "./industries";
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
  ["booking", /rezerv|vizit|laisv.*laik|registracij|booking/]
];

export const serviceDetails = {
  refresh: "Apimtį lemia esamų puslapių skaičius, turinio perkėlimas ir funkcijos, kurias reikia sutvarkyti ar pridėti.",
  website: "Kainą lemia puslapių skaičius, turinio paruošimas ir papildomos funkcijos.",
  booking: "Kainą lemia specialistų ir kalendorių skaičius, priminimai bei integracijos, pvz., avanso mokėjimai.",
  shop: "Kainą lemia katalogo dydis, mokėjimo ir pristatymo būdai bei prekių importas.",
  saas: "Kainą lemia naudotojų rolės, valdymo funkcijos ir integracijos su jūsų sistemomis.",
  maintenance: "Sutarsime, kokius turinio ir techninius darbus įtraukti į mėnesinę priežiūrą."
} satisfies Record<WebService, string>;

export function getConsultation(message: string) {
  const request = message.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const industry: Industry | undefined =
    industryChoices.find(item => item.id !== "beauty" && item.match.test(request)) ??
    industryChoices.find(item => item.match.test(request));
  const explicitService = specificNeeds.find(([, match]) => match.test(request))?.[0];
  const wantsWebsite = /svetain|puslap|paslaug.*pristat|website|landing page/.test(request);
  const wantsPrices = /kain|kiek kain|biudzet|ikain|price|cost/.test(request);
  const wantsCatalog = /paslaug|ka siul|ka kuriat|kainorast|vis.*kain/.test(request);
  const service = explicitService ?? industry?.service ?? (wantsWebsite ? "website" : undefined);
  const catalog = !service && (wantsPrices || wantsCatalog);

  return { industry, service, catalog };
}
