import { contactEmail, contactPhoneHref } from "../src/data/contact";
import { socialLinks } from "../src/data/socialLinks";
import type { Plugin } from "vite";
import { renderSearchPage, searchPages } from "./search-pages";
import { searchLinks, type SearchPath } from "../src/data/searchLinks";

const origin = "https://tilvoma.lt";
const brand = "TILVOMA";
const languages = ["lt", "en"] as const;
type Language = (typeof languages)[number];
type Metadata = { title: string; description: string };

type LocalizedPage = Record<Language, Metadata> & { archived?: true };

const pages: Record<string, LocalizedPage> = {
  "/": {
    lt: {
      title: "Svetainių kūrimas verslui ir atnaujinimas",
      description: "Verslo svetainių kūrimas nuo 299 €, atnaujinimas nuo 199 €. Kuriame el. parduotuves ir rezervacijų sistemas. Peržiūrėkite darbus ir gaukite pasiūlymą."
    },
    en: {
      title: "Business Website Design & Development",
      description: "TILVOMA builds and redesigns business websites, online stores and booking systems. See our work, explore pricing and get a quote."
    }
  },
  "/projects/stilloak-studio": {
    archived: true,
    lt: { title: "Stilloak Studio – verslo platformos projektas", description: "Stilloak Studio projekto apžvalga. Vientisas dizainas, paslaugų pristatymas ir privati kliento erdvė vienoje platformoje." },
    en: { title: "Stilloak Studio – Business Platform Case Study", description: "Explore the Stilloak Studio platform, bringing together a consistent design, clear service information and a private client area." }
  },
  "/demo/auto-detailing": {
    archived: true,
    lt: { title: "Northline Detailing – automobilių priežiūros svetainės koncepcija", description: "Automobilių priežiūros svetainės koncepcija su paslaugų paketais, darbų galerija ir rezervacijos užklausa." },
    en: { title: "Northline Detailing – Automotive Website Concept", description: "A website concept for an automotive detailing studio with service packages, a work gallery and an enquiry flow." }
  },
  "/demo/beauty-studio": {
    archived: true,
    lt: { title: "Élan Beauty – grožio studijos svetainės koncepcija", description: "Grožio studijos svetainės koncepcija su paslaugų kategorijomis, aiškiomis kainomis ir vizitų rezervacija." },
    en: { title: "Élan Beauty – Beauty Studio Website Concept", description: "A beauty studio website concept with clear service categories, pricing and a focus on appointment booking." }
  },
  "/demo/home-services": {
    archived: true,
    lt: { title: "Nordcraft Home – namų paslaugų svetainės koncepcija", description: "Namų paslaugų svetainės koncepcija su darbų pavyzdžiais, aptarnaujama teritorija ir kainos užklausa." },
    en: { title: "Nordcraft Home – Home Services Website Concept", description: "A home services website concept with examples of completed work, areas served and a route to request a quote." }
  },
  "/web-services-details": {
    lt: { title: "Rekvizitai ir kontaktai", description: "Vieši TILVOMA paslaugų kontaktiniai ir PVM rekvizitai." },
    en: { title: "Business Details and Contact Information", description: "Public contact and VAT details for TILVOMA services." }
  },
  "/web-services-privacy": {
    lt: { title: "Privatumo politika", description: "Kaip TILVOMA tvarko užklausų, pasiūlymų ir projektų duomenis." },
    en: { title: "Privacy Policy", description: "How TILVOMA handles data relating to enquiries, proposals and project delivery." }
  },
  "/cookie-policy": {
    lt: { title: "Slapukų politika", description: "Kaip TILVOMA naudoja slapukus ir kaip pakeisti savo sutikimo nustatymus." },
    en: { title: "Cookie Policy", description: "How TILVOMA uses cookies and how to manage your consent settings." }
  },
  "/web-services-terms": {
    lt: { title: "Paslaugų sąlygos", description: "TILVOMA projektų užsakymo, mokėjimo, darbų vykdymo ir perdavimo sąlygos." },
    en: { title: "Terms of Service", description: "Terms for ordering, paying for and receiving a TILVOMA project." }
  },
  "/web-services-refunds": {
    lt: { title: "Atsisakymas ir grąžinimai", description: "Kaip TILVOMA nagrinėja projekto nutraukimo, atsisakymo ir lėšų grąžinimo prašymus." },
    en: { title: "Cancellation and Refunds", description: "How TILVOMA handles requests to terminate a project, withdraw or receive a refund." }
  }
};

const websiteData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      name: brand,
      url: `${origin}/`,
      inLanguage: languages,
      publisher: { "@id": `${origin}/#organization` }
    },
    {
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      name: brand,
      url: `${origin}/`,
      logo: `${origin}/icon-512.png`,
      email: contactEmail,
      telephone: contactPhoneHref.slice(4),
      sameAs: socialLinks.map(({ href }) => href)
    }
  ]
};

const htmlEntities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

function escapeHtml(value: string) {
  return value.replace(/[&<>"]/g, (character) => htmlEntities[character]);
}

function localizedPath(path: string, language: Language) {
  return language === "lt" ? path : path === "/" ? "/en" : `/en${path}`;
}

function alternateLinks(path: string) {
  return [...languages, "x-default" as const].map((hreflang) => ({
    hreflang,
    href: `${origin}${localizedPath(path, hreflang === "x-default" ? "lt" : hreflang)}`
  }));
}

function homepageContent(language: Language) {
  const title = language === "lt" ? "Svetainių kūrimas verslui" : "Website design for businesses";
  const navigation = language === "lt"
    ? Object.entries(searchLinks).map(([href, label]) => `<li><a href="${href}">${escapeHtml(label)}</a></li>`).join("")
    : "";
  return `<main class="cinema-wrap">
    <h1>${title}</h1>
    <p>${escapeHtml(pages["/"][language].description)}</p>
    ${navigation ? `<ul>${navigation}</ul>` : ""}
    <a href="mailto:${contactEmail}">${contactEmail}</a>
    <a href="${language === "lt" ? "/en" : "/"}" hreflang="${language === "lt" ? "en" : "lt"}">${language === "lt" ? "English" : "Lietuviškai"}</a>
  </main>`;
}

function pageHtml(template: string, path: string, language: Language) {
  const localizedPage = Object.hasOwn(pages, path) ? pages[path] : undefined;
  const searchPath = language === "lt" && Object.hasOwn(searchPages, path) ? path as SearchPath : undefined;
  const searchPage = searchPath ? searchPages[searchPath] : undefined;
  const page = localizedPage?.[language] ?? (searchPage && { title: searchPage.title ?? searchPage.heading, description: searchPage.description });
  const isArchived = localizedPage?.archived === true;
  const isProposal = path === "/private-proposal";
  const fallbackTitle = isProposal ? "Kliento projektas" : language === "lt" ? "Puslapis nerastas" : "Page not found";
  const title = escapeHtml(`${page?.title ?? fallbackTitle} | ${brand}`);
  const head = [`<title>${title}</title>`];

  if (page) {
    const url = `${origin}${localizedPath(path, language)}`;
    const image = `${origin}/tilvoma-share.jpg`;
    const alt = language === "lt" ? "TILVOMA logotipas ir geometrinės prekės ženklo formos" : "TILVOMA logo and geometric brand artwork";
    const meta = {
      description: page.description,
      robots: isArchived ? "noindex, follow" : "index, follow, max-image-preview:large",
      "og:type": "website",
      "og:locale": language === "lt" ? "lt_LT" : "en_GB",
      ...(!isArchived && !searchPage ? { "og:locale:alternate": language === "lt" ? "en_GB" : "lt_LT" } : {}),
      "og:site_name": brand,
      "og:title": `${page.title} | ${brand}`,
      "og:description": page.description,
      "og:url": url,
      "og:image": image,
      "og:image:type": "image/jpeg",
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:alt": alt,
      "twitter:card": "summary_large_image",
      "twitter:title": `${page.title} | ${brand}`,
      "twitter:description": page.description,
      "twitter:image": image,
      "twitter:image:alt": alt
    };
    head.push(
      ...Object.entries(meta).map(([key, value]) => `<meta ${key.startsWith("og:") ? "property" : "name"}="${key}" content="${escapeHtml(value)}" />`),
      `<link rel="canonical" href="${url}" />`
    );
    if (!isArchived && !searchPage) {
      head.push(...alternateLinks(path).map(({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${href}" />`));
    }

    if (searchPath) {
      const breadcrumb = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Pradžia", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: searchLinks[searchPath], item: url }
        ]
      };
      head.push(`<script type="application/ld+json">${JSON.stringify(breadcrumb)}</script>`);
      if (searchPage?.service) {
        const service = {
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": `${url}#service`,
          name: searchPage.heading,
          description: searchPage.description,
          url,
          provider: { "@id": `${origin}/#organization`, "@type": "Organization", name: brand, url: `${origin}/` }
        };
        head.push(`<script type="application/ld+json">${JSON.stringify(service)}</script>`);
      }
    }
    if (path === "/") {
      head.push('<link rel="preload" as="image" href="/stilloak-hero-designs.webp" />');
      if (language === "lt") {
        head.push(`<script type="application/ld+json">${JSON.stringify(websiteData)}</script>`);
      }
    }
  } else {
    head.push('<meta name="robots" content="noindex, nofollow" />');
  }

  const markup = head.join("\n    ");
  if (searchPath) return renderSearchPage(searchPath, markup, escapeHtml);
  const html = template.replace('<html lang="lt">', `<html lang="${language}">`).replace("<!-- page metadata -->", () => markup);
  return path === "/" ? html.replace('<div id="root"></div>', () => `<div id="root">${homepageContent(language)}</div>`) : html;
}

export function seo(): Plugin {
  return {
    name: "stilloak-seo",
    transformIndexHtml(html, context) {
      if (!context.server) return html;
      const pathname = new URL(context.originalUrl ?? context.path, "http://localhost").pathname.replace(/\/+$/, "");
      const language = /^\/en(?:\/|$)/.test(pathname) ? "en" : "lt";
      const path = (language === "en" ? pathname.slice(3) : pathname) || "/";
      return pageHtml(html, /^\/pasiulymas\/[a-f0-9]{64}$/i.test(path) ? "/private-proposal" : path, language);
    },
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const index = bundle["index.html"];
        if (!index || index.type !== "asset" || typeof index.source !== "string") {
          this.error("Cannot generate SEO pages without the Vite HTML entry.");
        }
        const template = index.source;
        for (const path of Object.keys(pages)) {
          for (const language of languages) {
            const url = localizedPath(path, language);
            const html = pageHtml(template, path, language);
            if (url === "/") {
              index.source = html;
            } else {
              this.emitFile({ type: "asset", fileName: `${url.slice(1)}.html`, source: html });
            }
          }
        }
        for (const path of Object.keys(searchPages)) {
          this.emitFile({ type: "asset", fileName: `${path.slice(1)}.html`, source: pageHtml(template, path, "lt") });
        }
        this.emitFile({ type: "asset", fileName: "404.html", source: pageHtml(template, "/404", "lt") });
        this.emitFile({ type: "asset", fileName: "private-proposal.html", source: pageHtml(template, "/private-proposal", "lt") });

        const indexablePaths = Object.keys(pages).filter((path) => !pages[path].archived);
        const entries = indexablePaths.flatMap((path) => languages.map((language) => {
          const links = alternateLinks(path).map(({ hreflang, href }) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`);
          return [
            "  <url>",
            `    <loc>${origin}${localizedPath(path, language)}</loc>`,
            ...links,
            "  </url>"
          ].join("\n");
        }));
        entries.push(...Object.keys(searchPages).map((path) => `  <url><loc>${origin}${path}</loc></url>`));
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
            ...entries,
            "</urlset>",
            ""
          ].join("\n")
        });
      }
    }
  };
}
