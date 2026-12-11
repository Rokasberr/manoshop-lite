import { copy, localPath, setPageMetadata } from "./lib/language";
import { ArrowLeft, ArrowRight, Check, Mail, Phone } from "lucide-react";
import { useEffect } from "react";
import PublicPageShell from "./components/PublicPageShell";

export default function BusinessDetailsPage() {
  useEffect(() => {
    const title = copy("Stilloak Web rekvizitai | Stilloak Web", "Business details | Stilloak Web");
    const description = copy("Vieši Stilloak Web paslaugų kontaktiniai ir PVM rekvizitai.", "Public contact and VAT details for Stilloak Web services.");
    setPageMetadata(title, description);
  }, []);

  return (
    <PublicPageShell>
      <main className="detail-page business-details-page">
        <section className="section legal-hero">
          <a className="detail-back-link" href={localPath("/")}><ArrowLeft size={17} /> {copy("Grįžti į pradžią", "Back to home")}</a>
          <span className="detail-eyebrow">{copy("STILLOAK WEB · REKVIZITAI", "STILLOAK WEB · BUSINESS DETAILS")}</span>
          <h1>{copy("Aiški informacija prieš pradedant projektą.", "Information to review before starting a project.")}</h1>
          <p>{copy("Vieši Stilloak Web paslaugų kontaktiniai ir PVM rekvizitai.", "Public contact and VAT details for Stilloak Web services.")}</p>
        </section>

        <section className="section legal-card-grid">
          <article className="legal-primary-card">
            <span>{copy("Paslaugų teikėjas", "Service provider")}</span>
            <h2>Stilloak Studio</h2>
            <div className="legal-detail-row"><Check size={18} /><div><small>{copy("Prekės ženklas", "Trading name")}</small><strong>Stilloak Studio</strong></div></div>
            <div className="legal-detail-row"><Check size={18} /><div><small>{copy("PVM mokėtojo kodas", "VAT registration number")}</small><strong>LT100020711618</strong></div></div>
          </article>

          <article className="legal-contact-card">
            <span>{copy("Kontaktai", "Contact")}</span>
            <a href="mailto:labas@stilloak-studio.com"><Mail size={20} /><div><small>{copy("El. paštas", "Email")}</small><strong>labas@stilloak-studio.com</strong></div></a>
            <a href="tel:+37063843445"><Phone size={20} /><div><small>{copy("Telefonas", "Phone")}</small><strong>+370 638 43445</strong></div></a>
          </article>
        </section>

        <section className="section legal-links-card">
          <div>
            <span>{copy("Teisinė informacija", "Legal information")}</span>
            <h2>{copy("Prieš užsakymą susipažinkite su paslaugų informacija.", "Review our service information before ordering.")}</h2>
          </div>
          <div className="legal-link-list">
            <a href={localPath("/web-services-privacy")}>{copy("Privatumo informacija ", "Privacy information ")}<ArrowRight size={17} /></a>
            <a href={localPath("/web-services-terms")}>{copy("Paslaugų sąlygos ", "Terms of service ")}<ArrowRight size={17} /></a>
            <a href={localPath("/web-services-refunds")}>{copy("Atsisakymas ir grąžinimai ", "Cancellation and refunds ")}<ArrowRight size={17} /></a>
          </div>
        </section>
      </main>
    </PublicPageShell>
  );
}
