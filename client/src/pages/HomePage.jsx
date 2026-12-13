import { ArrowRight, ArrowUpRight, CheckCircle2, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import MembershipPricingShowcase from "../components/MembershipPricingShowcase";
import Seo from "../components/Seo";
import { getLocalizedDigitalProducts } from "../constants/digitalProducts";
import { useLanguage } from "../context/LanguageContext";

const collageScreens = [
  "/stilloak/collection/budget-clarity.svg",
  "/story/members-dashboard-preview.svg",
  "/stilloak/collection/goal-pace.svg",
  "/stilloak/collection/recurring-flow.svg",
  "/stilloak/collection/private-archive.svg",
  "/stilloak/collection/monthly-rhythm.svg",
];

const HomePage = () => {
  const { language, t } = useLanguage();
  const copy = t("home");
  const products = getLocalizedDigitalProducts(language).slice(0, 3);

  return (
    <div className="space-y-8 pb-8">
      <Seo
        title={copy.seoTitle}
        description={copy.seoDescription}
        path="/"
        schema={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Stilloak Studio",
          url: "https://www.stilloak-studio.com/",
          description: copy.seoDescription,
        }}
      />

      <section className="studio-hero marketing-dark relative isolate overflow-hidden">
        <div className="studio-collage" aria-hidden="true">
          <div className="studio-collage-grid">
            {collageScreens.map((screen) => (
              <img key={screen} src={screen} alt="" draggable="false" />
            ))}
          </div>
        </div>

        <div className="studio-hero-copy relative z-10">
          <p className="studio-kicker"><span /> Stilloak Studio</p>
          <h1 className="studio-hero-title mt-5 font-display font-bold">
            {copy.heroTitle}<span>.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/80 sm:text-lg">
            {copy.heroSubtitle}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/digital-products" className="button-primary min-h-[50px] gap-3">
              {copy.primaryCta}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/pricing" className="hero-outline-button min-h-[50px]">
              {copy.secondaryCta}
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-white/72">
            {copy.trustRow.slice(0, 3).map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="studio-highlight" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="public-section">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <span className="eyebrow">{copy.digitalEyebrow}</span>
            <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">{copy.digitalTitle}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{copy.digitalText}</p>
          </div>
          <Link to="/digital-products" className="button-primary">
            {copy.digitalButton}
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-lg border border-[rgb(var(--line))] bg-[rgb(var(--surface))] shadow-[0_18px_54px_rgba(31,26,23,0.08)]">
              <img
                src={product.imageUrl}
                alt={product.imageAlt || `${product.title} preview`}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover object-top"
              />
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow">{product.category}</span>
                  <span className="font-display text-xl font-bold">{product.priceLabel}</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold leading-tight">{product.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{product.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(product.badges || []).slice(0, 3).map((badge) => (
                    <span key={badge} className="rounded-lg border border-[rgb(var(--line))] bg-[rgb(var(--surface-soft))] px-2.5 py-1 text-xs font-semibold text-muted">
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <MembershipPricingShowcase headingLevel="h2" />

      <section className="grid gap-5 lg:grid-cols-[0.78fr_1.22fr]">
        <div className="rounded-lg border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-6 shadow-[0_20px_70px_rgba(31,26,23,0.08)]">
          <span className="eyebrow">{copy.whyEyebrow}</span>
          <h2 className="mt-4 font-display text-3xl font-bold">{copy.whyTitle}</h2>
          <p className="mt-4 text-sm leading-7 text-muted">{copy.whyText}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {copy.whyItems.map((item) => (
            <article key={item.title} className="rounded-lg border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-5">
              <CheckCircle2 size={18} className="text-[rgb(var(--accent-strong))]" />
              <h3 className="mt-4 font-display text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-6 shadow-[0_20px_70px_rgba(31,26,23,0.08)] sm:p-8">
        <span className="eyebrow">{copy.howEyebrow}</span>
        <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">{copy.howTitle}</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {copy.howSteps.map((step, index) => (
            <article key={step.title} className="rounded-lg border border-[rgb(var(--line))] bg-[rgb(var(--surface-soft))] p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[rgb(var(--accent)/0.12)] text-sm font-bold text-[rgb(var(--accent-strong))]">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {copy.faqItems.map((item) => (
          <article key={item.question} className="rounded-lg border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-5">
            <h3 className="font-display text-xl font-bold">{item.question}</h3>
            <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
          </article>
        ))}
      </section>

      <section className="marketing-dark rounded-lg px-6 py-8 sm:px-8 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <span className="hero-chip">{copy.finalEyebrow}</span>
            <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">{copy.finalTitle}</h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-white/72 sm:text-base">{copy.finalText}</p>
          </div>
          <Link to="/digital-products" className="button-primary gap-2">
            <FileSpreadsheet size={16} />
            {copy.finalCta}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
