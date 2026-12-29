import { contactEmail, contactPhone, contactPhoneHref } from "../src/data/contact";
import { searchLinks, type SearchPath } from "../src/data/searchLinks";
import { getPriceLabel, webServices, type WebService } from "../src/data/webServices";

type Section = { title: string; text: string };
type SearchPage = { heading: string; description: string; sections: Section[]; title?: string; service?: WebService; cta?: { label: string; href: string } };

const price = (service: WebService) => getPriceLabel(service, "start");

export const searchPages: Record<SearchPath, SearchPage> = {
  "/svetainiu-kurimas": {
    heading: "Internetinių svetainių kūrimas verslui",
    service: "website",
    description: `Kuriame verslo svetaines ${price("website")}. Mobilus dizainas, paieškos pagrindai ir užklausų forma. Prireikus įdiegiame rezervacijas ar el. prekybą.`,
    sections: [
      { title: "Paslaugų svetainė", text: "Aiškiai pristatykite, ką siūlote, kiek tai kainuoja ir kaip su jumis susisiekti. Struktūrą pritaikome klientui, kuris svetainėje apsilanko telefonu." },
      { title: "Rezervacijos ir el. prekyba", text: "Jei klientai turėtų užsirašyti į vizitą arba nusipirkti prekę, suplanuojame rezervacijos ar atsiskaitymo eigą ir jos valdymą." },
      { title: "Nuo apimties iki paleidimo", text: "Iš anksto suderiname puslapius, funkcijas, kainą ir terminą. Prieš paleidimą patikriname svarbiausius veiksmus, paruošiame SEO pagrindus ir prijungiame domeną." }
    ]
  },
  "/svetainiu-atnaujinimas": {
    heading: "Esamų svetainių atnaujinimas",
    service: "refresh",
    description: `Svetainių atnaujinimas ${price("refresh")}. Sutvarkome mobilų vaizdą, navigaciją ir kelią iki užklausos. Pasiūlymą paruošiame įvertinę esamą svetainę.`,
    sections: [
      { title: "Peržiūrime dabartinę svetainę", text: "Įvertiname, ar telefone lengva rasti paslaugas, kainas ir kontaktus. Aptariame, kuriuos puslapius, turinį ir funkcijas verta išsaugoti." },
      { title: "Atnaujiname dizainą ir navigaciją", text: "Sutvarkome išdėstymą, meniu ir užklausos kelią. Pagal susitarimą atnaujiname turinį arba pridedame reikalingų funkcijų." },
      { title: "Suplanuojame perėjimą", text: "Jeigu keičiasi puslapių adresai, suderiname peradresavimus. Prieš paleidimą patikriname mobiliąją versiją, pagrindines nuorodas ir formas." }
    ]
  },
  "/rezervaciju-sistemos": {
    heading: "Internetinės rezervacijų sistemos verslui",
    title: "Rezervacijų sistemų kūrimas",
    service: "booking",
    description: `Kuriame rezervacijų sistemas ${price("booking")}. Klientai pasirenka paslaugą ir laisvą laiką, o jūs valdote vizitus kalendoriuje.`,
    sections: [
      { title: "Kaip klientas rezervuoja vizitą", text: "Klientas pasirenka paslaugą ir laisvą laiką telefone arba kompiuteryje. Pateikęs kontaktus jis gauna vizito patvirtinimą." },
      { title: "Kaip valdysite užimtumą", text: "Prieš kurdami išsiaiškiname, kaip nustatote darbo laiką, kiek specialistų priima klientus ir kaip keičiate vizitus. Pagal šiuos poreikius parenkame kalendoriaus ir rezervacijų valdymą." },
      { title: "Prijungimas prie jūsų svetainės", text: "Aptariame, ar rezervaciją patogiau įdiegti esamoje svetainėje, ar kurti naują. Veikiančią rezervaciją galite išbandyti „Studio Mademoiselle“ projekte, kurį rasite atrinktuose darbuose." }
    ]
  },
  "/svetaine-grozio-salonui": {
    heading: "Svetainė grožio salonui su rezervacija",
    service: "booking",
    description: "Kuriame svetaines grožio salonams, kirpykloms ir specialistams. Klientai randa paslaugas, kainas ir laisvus laikus, tada rezervuoja vizitą internetu.",
    sections: [
      { title: "Klientui aišku, ką rinktis", text: "Svetainėje pateikiame paslaugų aprašymus, kainas ir trukmę. Pridedame darbų galeriją, komandos pristatymą ir kontaktus, kad klientas galėtų priimti sprendimą telefone." },
      { title: "Rezervacija pagal salono darbo tvarką", text: "Suderiname, kaip klientas pasirenka paslaugą ir laiką, kas valdo specialistų grafikus ir kaip pranešama apie rezervaciją. Jei reikia avanso ar atšaukimo taisyklių, įtraukiame jas į pasiūlymą." },
      { title: "Kiek kainuoja ir nuo ko pradėti", text: `Verslo svetainės kaina – ${price("website")}, rezervacijų sistemos – ${price("booking")}. Bendrą projekto kainą ir terminą pateikiame įvertinę svetainės apimtį, specialistų skaičių ir tai, kokią rezervacijų sistemą jau naudojate.` }
    ]
  },
  "/el-parduotuviu-kurimas": {
    heading: "Elektroninių parduotuvių kūrimas",
    title: "El. parduotuvių kūrimas",
    service: "shop",
    description: `Kuriame el. parduotuves ${price("shop")}. Prekių katalogas, krepšelis, atsiskaitymas internetu ir užsakymų valdymas.`,
    sections: [
      { title: "Prekių katalogas", text: "Sutvarkome kategorijas, produktų korteles ir pasirenkamus variantus, pavyzdžiui, dydį ar spalvą. Katalogą ir pirkimo eigą pritaikome telefonams." },
      { title: "Mokėjimai ir pristatymas", text: "Pagal prekybos modelį suderiname mokėjimų būdus ir pristatymo pasirinkimus. Prieš paleidimą patikriname kelią nuo prekės pasirinkimo iki užsakymo patvirtinimo." },
      { title: "Parduotuvės valdymas", text: "Aptariame, kaip pridėsite prekes, keisite kainas ir tvarkysite užsakymus. Pasiūlyme įvertiname katalogo apimtį, turinio perkėlimą ir reikalingas integracijas." }
    ]
  },
  "/kainos": {
    heading: "Svetainių kūrimo ir atnaujinimo kainos",
    description: `Verslo svetainės ${price("website")}, atnaujinimas ${price("refresh")}, rezervacijų sistemos ${price("booking")}, el. parduotuvės ${price("shop")}.`,
    sections: [
      { title: "Nuo ko priklauso kaina", text: "Kainą lemia puslapių kiekis, reikalingas dizainas, turinio paruošimas ir funkcijos. Jeigu reikia mokėjimų, paskyrų ar integracijų, jas įvertiname atskirai." },
      { title: "Ką gausite pasiūlyme", text: "Suderinsime, kas įskaičiuota į projektą, kiek jis kainuos ir kada galėsime paleisti. Esamai svetainei pirmiausia atsiųskite jos adresą." }
    ]
  },
  "/darbai": {
    heading: "Atrinkti svetainių ir sistemų darbai",
    title: "Svetainių kūrimo darbų pavyzdžiai",
    description: "Peržiūrėkite „TILVOMA“ įgyvendintus darbus. Grožio studijos rezervacijos, finansų platforma ir kasdienės rutinos sistema.",
    sections: []
  },
  "/kontaktai": {
    heading: "Gaukite svetainės projekto pasiūlymą",
    title: "Kontaktai ir projekto užklausa",
    description: "Parašykite, ko reikia jūsų verslui, ir gaukite „TILVOMA“ pasiūlymą. Susisiekite telefonu, el. paštu arba per projekto užklausos formą.",
    sections: [
      { title: "Naujai svetainei", text: "Trumpai aprašykite veiklą, paslaugas ir ką lankytojas turėtų galėti padaryti: parašyti, užsirezervuoti laiką ar nusipirkti prekę." },
      { title: "Svetainės atnaujinimui", text: "Pridėkite esamos svetainės nuorodą ir parašykite, kas dabar nepatogu. Jei turite paleidimo terminą ar numatytą biudžetą, paminėkite užklausoje." }
    ],
    cta: { label: "Atidaryti užklausos formą", href: "/#kontaktai" }
  }
};

const mademoiselle = {
  title: "Studio Mademoiselle",
  text: "Grožio studija su paslaugų ir kainų pristatymu bei vizitų rezervacija internetu.",
  image: "studiomademoiselle-devices",
  url: "https://www.studiomademoiselle.com/"
};

const featured = [
  mademoiselle,
  { title: "Stilloak Studio", text: "Finansų ir produktyvumo platforma biudžetui, išlaidoms ir taupymo tikslams sekti.", image: "stilloak-studio-devices", url: "https://stilloak-studio.com/" },
  { title: "RESET by Stilloak", text: "Dienos rutinos sistema su įpročių žymėjimu, pažangos stebėjimu ir kontroliniu sąrašu.", image: "reset-devices", url: "https://reset.stilloak-studio.com/" }
];

const priceServices = ["website", "refresh", "booking", "shop", "saas", "maintenance"] as const;

export function renderSearchPage(path: SearchPath, head: string, escape: (text: string) => string) {
  const page = searchPages[path];
  const cta = page.cta ?? { label: "Gauti pasiūlymą", href: page.service ? `/?paslauga=${page.service}#kontaktai` : "/kontaktai" };
  const nav = Object.entries(searchLinks).map(([href, label]) =>
    `<a href="${href}"${href === path ? ' aria-current="page"' : ""}>${escape(label)}</a>`).join("");
  const sections = page.sections.map(({ title, text }) =>
    `<section class="search-panel"><h2>${escape(title)}</h2><p>${escape(text)}</p></section>`).join("");
  const extras: Partial<Record<SearchPath, string>> = {
    "/rezervaciju-sistemos": '<p><a href="/svetaine-grozio-salonui">Svetainė grožio salonui su rezervacija</a></p>',
    "/svetaine-grozio-salonui": `
      <section class="search-panel search-case" aria-labelledby="salon-case-title">
        <img src="/${mademoiselle.image}.webp" alt="„Studio Mademoiselle“ svetainė kompiuterio ir telefono ekranuose">
        <div>
          <h2 id="salon-case-title">Projektas „Studio Mademoiselle“</h2>
          <p>Plaukų studijos svetainėje paslaugos suskirstytos į kategorijas. Klientas gali palyginti kainas ir trukmę, o rezervacijos lange nuosekliai pasirinkti paslaugą, datą ir laiką.</p>
          <p>Atidarę projektą spauskite „Rezervuoti vizitą“. Tai demonstracinė rezervacija.</p>
          <a href="${mademoiselle.url}">Atidaryti „Studio Mademoiselle“ ir išbandyti rezervaciją</a>
        </div>
      </section>`,
    "/kainos": `<dl class="search-prices">${priceServices.map((key) => `<div><dt>${escape(webServices[key].title)}</dt><dd>${escape(price(key))}</dd></div>`).join("")}</dl>`,
    "/darbai": `<div class="search-projects">${featured.map((project) => `<article class="search-panel search-project"><img src="/${project.image}.webp" alt="${escape(project.title)} svetainė kompiuterio ir telefono ekranuose"${project === featured[0] ? "" : ' loading="lazy"'}><h2>${escape(project.title)}</h2><p>${escape(project.text)}</p><a href="${project.url}">Atidaryti svetainę</a>${project === mademoiselle ? '<a href="/svetaine-grozio-salonui">Plačiau apie svetainę grožio salonui</a>' : ""}</article>`).join("")}</div>`,
    "/kontaktai": `<ul class="search-contacts"><li><a href="${contactPhoneHref}">${contactPhone}</a></li><li><a href="mailto:${contactEmail}">${contactEmail}</a></li></ul>`
  };
  return `<!doctype html>
<html lang="lt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${head}
  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/search-pages.css">
</head>
<body>
  <a class="search-skip" href="#turinys">Pereiti prie turinio</a>
  <header class="search-top">
    <div class="search-wrap search-top-inner">
      <a class="search-brand" href="/"><img src="/tilvoma-mark.svg" alt="" width="42" height="42">TILVOMA</a>
      <nav aria-label="Pagrindinė navigacija">${nav}</nav>
    </div>
  </header>
  <main class="search-wrap" id="turinys">
    <nav class="search-breadcrumb" aria-label="Puslapio vieta"><a href="/">Pradžia</a><span aria-hidden="true">/</span><span>${escape(searchLinks[path])}</span></nav>
    <div class="search-intro">
      <h1>${escape(page.heading)}</h1>
      <p>${escape(page.description)}</p>
      <div class="search-actions"><a class="search-button" href="${escape(cta.href)}">${escape(cta.label)}</a>${path !== "/kainos" && path !== "/kontaktai" ? '<a href="/kainos">Peržiūrėti kainas</a>' : ""}</div>
    </div>
    ${extras[path] ?? ""}
    ${sections ? `<div class="search-sections">${sections}</div>` : ""}
  </main>
  <footer class="search-footer">
    <div class="search-wrap"><a href="/">TILVOMA</a><a href="/web-services-privacy">Privatumo informacija</a></div>
  </footer>
</body>
</html>`;
}
