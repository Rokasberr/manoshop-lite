import { copy, localPath } from "../lib/language";
import { useEffect, useState } from "react";
import { Check, Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { CONSENT_EVENT } from "../lib/analytics";

type Consent = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

const STORAGE_KEY = "stilloak-web-cookie-consent-v1";
const DEFAULT_CONSENT: Consent = { necessary: true, analytics: false, marketing: false };

function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Consent>;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing)
    };
  } catch {
    return null;
  }
}

export default function CookieConsentBanner({ inlineSettings = false }: { inlineSettings?: boolean }) {
  const [savedConsent, setSavedConsent] = useState<Consent | null>(() => readConsent());
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [draft, setDraft] = useState<Consent>(() => readConsent() || DEFAULT_CONSENT);

  useEffect(() => {
    const openSettings = () => {
      const stored = readConsent();
      setDraft(stored || DEFAULT_CONSENT);
      setPreferencesOpen(true);
    };

    window.addEventListener("stilloak-cookie-settings", openSettings);
    return () => window.removeEventListener("stilloak-cookie-settings", openSettings);
  }, []);

  useEffect(() => {
    if (!preferencesOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreferencesOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [preferencesOpen]);

  const save = (next: Consent) => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: next }));
    setSavedConsent(next);
    setDraft(next);
    setPreferencesOpen(false);
  };

  const openPreferences = () => {
    setDraft(readConsent() || DEFAULT_CONSENT);
    setPreferencesOpen(true);
  };

  const rejectNonEssential = () => save(DEFAULT_CONSENT);
  const acceptAll = () => save({ necessary: true, analytics: true, marketing: true });

  return (
    <>
      {!savedConsent && !preferencesOpen ? (
        <div className="cookie-banner-wrap">
          <section className="cookie-banner" aria-label={copy("Slapukų pasirinkimas", "Cookie preferences")}>
            <div className="cookie-icon" aria-hidden="true"><Cookie size={22} /></div>
            <div className="cookie-copy">
              <strong>{copy("Jūsų privatumas mums svarbus", "Your privacy matters")}</strong>
              <p>
                {copy("Naudojame būtinus slapukus svetainės veikimui. Analitikos ir rinkodaros slapukai naudojami tik gavus jūsų sutikimą. Daugiau informacijos rasite mūsų ", "We use essential cookies to run the website. Analytics and marketing cookies are used only with your consent. Learn more in our ")}<a href={localPath("/cookie-policy")}>{copy("slapukų politikoje", "cookie policy")}</a>.
              </p>
            </div>
            <div className="cookie-actions">
              <button className="cookie-button cookie-button-ghost" type="button" onClick={rejectNonEssential}>
                {copy("Tik būtini", "Essential only")}
              </button>
              <button className="cookie-button cookie-button-ghost" type="button" onClick={openPreferences}>
                <SlidersHorizontal size={15} /> {copy("Nustatymai", "Settings")}
              </button>
              <button className="cookie-button cookie-button-primary" type="button" onClick={acceptAll}>
                <Check size={15} /> {copy("Priimti visus", "Accept all")}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {savedConsent && !preferencesOpen ? (
        <button className={inlineSettings ? "cookie-reopen cookie-reopen-inline" : "cookie-reopen"} type="button" onClick={openPreferences}>
          <Cookie size={14} /> {copy("Slapukų nustatymai", "Cookie settings")}
        </button>
      ) : null}

      {preferencesOpen ? (
        <div className="cookie-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPreferencesOpen(false);
        }}>
          <section className="cookie-modal" role="dialog" aria-modal="true" aria-labelledby="cookie-modal-title">
            <div className="cookie-modal-head">
              <div>
                <span className="cookie-modal-kicker"><ShieldCheck size={14} /> {copy("Privatumo nustatymai", "Privacy settings")}</span>
                <h2 id="cookie-modal-title">{copy("Pasirinkite slapukus", "Choose your cookie preferences")}</h2>
                <p>{copy("Nebūtinas kategorijas galite įjungti arba išjungti bet kuriuo metu.", "You can enable or disable optional categories at any time.")}</p>
              </div>
              <button className="cookie-close" type="button" onClick={() => setPreferencesOpen(false)} aria-label={copy("Uždaryti", "Close")}>
                <X size={18} />
              </button>
            </div>

            <div className="cookie-category-list">
              <div className="cookie-category">
                <div><strong>{copy("Būtini", "Essential")}</strong><p>{copy("Reikalingi pagrindiniam svetainės veikimui ir saugumui.", "Required for core website functionality and security.")}</p></div>
                <span className="cookie-always">{copy("Visada įjungti", "Always on")}</span>
              </div>

              <div className="cookie-category">
                <div><strong>{copy("Analitika", "Analytics")}</strong><p>{copy("Padeda suprasti, kaip lankytojai naudojasi svetaine ir ką galime pagerinti.", "Helps us understand how visitors use the site and what we can improve.")}</p></div>
                <button
                  className={draft.analytics ? "cookie-toggle is-on" : "cookie-toggle"}
                  type="button"
                  aria-pressed={draft.analytics}
                  onClick={() => setDraft((current) => ({ ...current, analytics: !current.analytics }))}
                ><span /></button>
              </div>

              <div className="cookie-category">
                <div><strong>{copy("Rinkodara", "Marketing")}</strong><p>{copy("Skirta reklamos rezultatų matavimui ir aktualesnių kampanijų rodymui.", "Measures ad results and helps us show more relevant campaigns.")}</p></div>
                <button
                  className={draft.marketing ? "cookie-toggle is-on" : "cookie-toggle"}
                  type="button"
                  aria-pressed={draft.marketing}
                  onClick={() => setDraft((current) => ({ ...current, marketing: !current.marketing }))}
                ><span /></button>
              </div>
            </div>

            <div className="cookie-modal-footer">
              <div className="cookie-policy-links">
                <a href={localPath("/web-services-privacy")}>{copy("Privatumo politika", "Privacy policy")}</a>
                <a href={localPath("/cookie-policy")}>{copy("Slapukų politika", "Cookie policy")}</a>
              </div>
              <div className="cookie-actions">
                <button className="cookie-button cookie-button-ghost" type="button" onClick={rejectNonEssential}>{copy("Tik būtini", "Essential only")}</button>
                <button className="cookie-button cookie-button-primary" type="button" onClick={() => save(draft)}>{copy("Išsaugoti pasirinkimą", "Save preferences")}</button>
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
