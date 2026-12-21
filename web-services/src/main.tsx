import { copy, isEnglish, pagePath } from "./lib/language";
import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import BusinessDetailsPage from "./BusinessDetailsPage";
import CookieConsentBanner from "./components/CookieConsentBanner";
import FooterLinksPortal from "./components/FooterLinksPortal";
import LegalInfoPage from "./LegalInfoPage";
import PortfolioDetailPage from "./PortfolioDetailPage";
import { initializeAnalytics } from "./lib/analytics";
import { captureLeadAttribution } from "./lib/leadAttribution";
import { installProposalTracking } from "./lib/proposalTracking";
import "./styles/main.css";
import "./styles/polish.css";
import "./styles/cookies.css";
import "./styles/background.css";
import "./styles/experience.css";
import "./styles/mobile-menu-fix.css";
import "./styles/footer-refresh.css";
import "./styles/footer-mobile-polish.css";
import "./styles/marketing-upgrade.css";
import "./styles/premium-site.css";
import "./styles/detail-pages.css";
import "./styles/home-offers.css";
import "./styles/cinema-home.css";

const proposalMatch = pagePath.match(/^\/pasiulymas\/([a-f0-9]{64})\/?$/i);
const normalizedPath = pagePath;
const isHomePage = normalizedPath === "/";
const projectPaths = new Set([
  "/projects/stilloak-studio",
  "/demo/auto-detailing",
  "/demo/beauty-studio",
  "/demo/home-services"
]);
const isProjectPage = projectPaths.has(normalizedPath);
const isBusinessDetailsPage = normalizedPath === "/web-services-details";
const legalPaths = new Set([
  "/web-services-privacy",
  "/cookie-policy",
  "/web-services-terms",
  "/web-services-refunds"
]);
const isLegalInfoPage = legalPaths.has(normalizedPath);

if (isEnglish && proposalMatch) {
  window.location.replace(`${pagePath}${window.location.search}${window.location.hash}`);
}

document.documentElement.lang = copy("lt", "en");

captureLeadAttribution();
initializeAnalytics();
installProposalTracking();
const ProposalPage = lazy(() => import("./ProposalPage"));
const NotFoundPage = lazy(() => import("./NotFoundPage"));

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Suspense fallback={null}>
      {proposalMatch ? (
        <ProposalPage token={proposalMatch[1]} />
      ) : isHomePage ? (
        <App />
      ) : isProjectPage ? (
        <PortfolioDetailPage path={normalizedPath} />
      ) : isBusinessDetailsPage ? (
        <BusinessDetailsPage />
      ) : isLegalInfoPage ? (
        <LegalInfoPage path={normalizedPath} />
      ) : (
        <NotFoundPage />
      )}
    </Suspense>
    <FooterLinksPortal />
    {!isHomePage && !isBusinessDetailsPage && !isLegalInfoPage && <CookieConsentBanner />}
  </StrictMode>
);
