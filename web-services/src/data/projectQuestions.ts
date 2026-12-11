import { formatEuro, getAffordableWebsiteScope, maintenancePriceLabel, websiteScopes, type WebsiteScope } from "./pricing";
import { getPriceLabel, getStartingPrice, type WebService } from "./webServices";

export const projectQuestions = [
  { id: "first-phase", label: "Nuo ko pradėti?", text: "Pagal mano projektą pasiūlyk pirmą etapą. Kurios funkcijos būtinos paleidimui, o kurias galėčiau pridėti vėliau?" },
  { id: "budget", label: "Kaip tilpti į biudžetą?", text: "Kaip galėčiau sumažinti dabartinę projekto apimtį? Ką verta palikti pirmam etapui, kad būtų lengviau tilpti į biudžetą?" },
  { id: "launch", label: "Ką paruošti paleidimui?", text: "Kokią informaciją, turinį ar prieigas turėčiau paruošti pasirinktam projektui prieš pradedant? Jei yra pageidaujama data, ką reikėtų pasiruošti pirmiausia?" }
] as const;

export type ProjectQuestion = (typeof projectQuestions)[number];

const projectPreparation = {
  refresh: { first: "Sutvarkykite problemas, trukdančias klientui atlikti pagrindinį veiksmą svetainėje. Likusių puslapių dizainą galima atnaujinti vėliau.", launch: "Paruoškite svetainės nuorodą, probleminių puslapių sąrašą ir turinį, kurį reikia išsaugoti." },
  website: { first: "Pradėkite nuo paslaugų pristatymo ir veikiančios užklausos formos. Galeriją ar papildomas kalbas galima pridėti vėliau.", launch: "Paruoškite paslaugų sąrašą, kontaktus, logotipą, pagrindines nuotraukas ir domeno informaciją, jei jį jau turite." },
  booking: { first: "Pradėkite nuo paslaugos ir laisvo laiko pasirinkimo. Priminimus ar papildomus mokėjimo būdus galima aptarti vėliau.", launch: "Paruoškite paslaugų pavadinimus, kainas, trukmę, specialistų darbo laikus ir rezervacijos atšaukimo taisykles." },
  shop: { first: "Pradėkite nuo pagrindinių prekių, vieno mokėjimo ir vieno pristatymo būdo. Katalogą bei integracijas galėsite plėsti vėliau.", launch: "Paruoškite prekių nuotraukas, aprašymus ir kainas, pristatymo bei grąžinimo taisykles." },
  saas: { first: "Apibrėžkite vieną svarbiausią procesą, kurį sistema turi atlikti. Papildomas ataskaitas ir integracijas suplanuokite atskirai.", launch: "Aprašykite pagrindinį procesą, naudotojų roles ir sistemas, kurias reikės susieti. Pridėkite pavyzdinių duomenų be konfidencialios informacijos." },
  maintenance: { first: "Pradėkite nuo svetainės veikimo patikros ir sudarykite svarbiausių techninių darbų sąrašą.", launch: "Paruoškite svetainės nuorodą ir surašykite pastebėtas problemas, ankstesnius atnaujinimus bei pageidaujamus turinio pakeitimus." }
} satisfies Record<WebService, { first: string; launch: string }>;

type Preparation = { service: WebService; scope?: WebsiteScope; budget?: number; deadline?: string };

export function getProjectQuestionFallback(question: ProjectQuestion, { service, scope = "start", budget, deadline }: Preparation) {
  const tips = projectPreparation[service];
  if (question.id === "launch") {
    return deadline ? `${tips.launch}\n\nPageidaujama data: ${deadline}. Galimą paleidimo dieną patvirtinsime įvertinę darbus.` : tips.launch;
  }
  if (question.id === "first-phase") return tips.first;
  if (service === "maintenance") return `Svetainės priežiūra kainuoja ${maintenancePriceLabel}.`;
  const price = getStartingPrice(service, scope);
  if (price === null) {
    return budget === undefined
      ? "Šios apimties kaina individuali. Įrašykite savo biudžetą, kad galėtume įvertinti, ką į jį įtraukti."
      : `Šios apimties kainą ir atitikimą ${formatEuro(budget)} biudžetui įvertinsime individualiai.`;
  }
  if (budget === undefined) return `Pasirinkto varianto kaina ${getPriceLabel(service, scope)}. Įrašykite projekto biudžetą skaičiuoklėje, kad galėtume palyginti.`;
  if (price <= budget) {
    return `Pradinė ${formatEuro(price)} projekto kaina telpa į ${formatEuro(budget)} biudžetą. Tikslią kainą patvirtinsime įvertinę pasirinktas funkcijas.`;
  }

  const alternative = service === "website" ? getAffordableWebsiteScope(budget) : undefined;
  const difference = `Pradinė kaina biudžetą viršija ${formatEuro(price - budget)}.`;
  if (alternative) {
    return `${difference} Galite rinktis mažesnę apimtį: ${websiteScopes[alternative].name.toLowerCase()} (${getPriceLabel(service, alternative)}).`;
  }
  return `${difference} Šiai paslaugai pigesnio varianto kainyne šiuo metu nėra. Užklausoje galime aptarti, kuriuos darbus verta atlikti pirmiausia.`;
}
