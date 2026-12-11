import { copy, localPath } from "../lib/language";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Facebook, Instagram } from "lucide-react";
import { legalLinks } from "../data/siteContent";
import { socialLinks } from "../data/socialLinks";

const navigationLinks = [
  [copy("Paslaugos", "Services"), "#paslaugos"],
  [copy("Kainos", "Pricing"), "#kainos"],
  [copy("Procesas", "Process"), "#procesas"],
  [copy("Kontaktai", "Contact"), "#kontaktai"]
] as const;

export default function FooterLinksPortal() {
  const [footer, setFooter] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setFooter(document.querySelector<HTMLElement>(".site-footer"));
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!footer) return null;

  return createPortal(
    <div className="footer-links-block" aria-label={copy("Footerio nuorodos", "Footer links")}>
      <div className="footer-link-group footer-nav-group">
        <span className="footer-label">{copy("Naršymas", "Browse")}</span>
        <nav className="footer-link-list" aria-label={copy("Footerio navigacija", "Footer navigation")}>
          {navigationLinks.map(([label, href]) => (
            <a key={href} href={localPath(href.startsWith("#") ? "/" + href : href)}>{label}</a>
          ))}
        </nav>
      </div>
      <div className="footer-link-group footer-legal-group">
        <span className="footer-label">{copy("Teisinė informacija", "Legal information")}</span>
        <nav className="footer-link-list" aria-label={copy("Teisinė informacija", "Legal information")}>
          {legalLinks.map(([label, href]) => (
            <a key={href} href={localPath(href.startsWith("#") ? "/" + href : href)}>{label}</a>
          ))}
        </nav>
      </div>
      <div className="footer-link-group footer-social-group">
        <span className="footer-label">{copy("Sekite Stilloak", "Follow Stilloak")}</span>
        <nav className="footer-link-list footer-social-list" aria-label={copy("Socialiniai tinklai", "Social media")}>
          {socialLinks.map(({ label, href }, index) => {
            const Icon = index === 0 ? Facebook : Instagram;

            return (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={copy(`${label} (atsidarys naujame lange)`, `${label} (opens in a new tab)`)}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </div>,
    footer
  );
}
