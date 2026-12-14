import { copy, isEnglish, pagePath } from "../lib/language";

export default function LanguageSwitch() {
  const path = isEnglish ? pagePath : pagePath === "/" ? "/en" : `/en${pagePath}`;
  const href = `${path}${window.location.search}${window.location.hash}`;
  return (
    <a className="language-switch" href={href} hrefLang={copy("en", "lt")} lang={copy("en", "lt")}
      onClick={(event) => {
        event.currentTarget.href = `${href.split("#")[0]}${window.location.hash}`;
      }}
      aria-label={copy("Read in English", "Skaityti lietuviškai")}>
      {copy("EN", "LT")}
    </a>
  );
}
