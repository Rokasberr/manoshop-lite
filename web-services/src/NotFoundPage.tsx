import { contactEmail } from "./data/contact";
import { copy, localPath } from "./lib/language";
import { ArrowLeft, Home, Mail } from "lucide-react";
import "./styles/proposal.css";

const NotFoundPage = () => <main className="proposal-shell proposal-centered">
  <section className="proposal-card web-not-found">
    <p className="proposal-eyebrow">{copy("404 · Puslapis nerastas", "404 · Page not found")}</p>
    <h1>{copy("Šios nuorodos nėra", "Page not found")}</h1>
    <p>{copy("Nuoroda galėjo pasikeisti arba būti įvesta neteisingai. Grįžkite į TILVOMA pradžią arba susisiekite.", "The link may have changed or been entered incorrectly. Return to the TILVOMA homepage or get in touch.")}</p>
    <div className="web-not-found-actions"><a className="proposal-primary-button" href={localPath("/")}><Home size={18} /> {copy("Į pradžią", "Go to homepage")}</a><button className="proposal-secondary-button" type="button" onClick={() => window.history.back()}><ArrowLeft size={18} /> {copy("Grįžti", "Back")}</button><a className="proposal-secondary-button" href={`mailto:${contactEmail}`}><Mail size={18} /> {copy("Kontaktai", "Contact")}</a></div>
  </section>
</main>;

export default NotFoundPage;
