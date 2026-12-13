import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import Seo from "../components/Seo";
import { useLanguage } from "../context/LanguageContext";

const collageColumns = [
  ["rings", "light", "wave"],
  ["type", "orbit", "light"],
  ["wave", "type", "rings"],
];

const HomePage = () => {
  const { t } = useLanguage();
  const copy = t("home");

  return (
    <>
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

      <section className="studio-hero" aria-labelledby="studio-title">
        <div className="studio-collage" aria-hidden="true">
          <div className="studio-collage-grid">
            {collageColumns.map((panels, column) => (
              <div className="studio-collage-column" key={panels.join("-")}>
                {panels.map((panel) => (
                  <div className={`studio-art studio-art-${panel}`} key={panel}>
                    {panel === "type" && (
                      <div className="studio-art-type-copy">
                        <span>Stilloak Studio</span>
                        <strong>{column === 1 ? t("navbar").nav.savingStudio : t("navbar").nav.digitalProducts}</strong>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="studio-hero-copy">
          <h1 id="studio-title" className="studio-hero-title">
            <img src="/favicon.svg" alt="" width="64" height="64" />
            <span>Stilloak Studio</span>
          </h1>
          <p>{copy.heroTitle}</p>
          <div className="studio-hero-actions">
            <Link to="/digital-products" className="button-primary min-h-[48px] gap-2">
              {copy.primaryCta}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/savings-studio" className="hero-outline-button min-h-[48px]">
              {t("navbar").nav.savingStudio}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
