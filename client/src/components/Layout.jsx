import { Outlet, useLocation } from "react-router-dom";

import Navbar from "./Navbar";
import Footer from "./Footer";
import CookieConsentBanner from "./CookieConsentBanner";
import NavigationEffects from "./NavigationEffects";

const Layout = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isSavingsStudioWorkspace = pathname === "/members/savings-studio";
  const isBusinessWorkspace = pathname === "/business" || pathname.startsWith("/business/");
  const isWideWorkspace = isSavingsStudioWorkspace || isBusinessWorkspace;
  const mainContainerClassName = isHome
    ? "mx-auto w-full max-w-[1680px] px-3 pt-3 sm:px-6 lg:px-8"
    : isWideWorkspace
    ? "mx-auto w-full max-w-[1800px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 2xl:px-10"
    : "mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8";

  return (
    <div className="app-surface relative min-h-screen overflow-x-hidden">
      <NavigationEffects />
      <div className="site-backdrop pointer-events-none absolute inset-0 -z-10" />
      <a
        href="#main-content"
        className="sr-only z-[90] rounded-lg bg-[rgb(var(--surface))] px-4 py-3 text-sm font-semibold text-[rgb(var(--text))] shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pereiti prie turinio
      </a>

      <Navbar />

      <main id="main-content" className={mainContainerClassName}>
        <Outlet />
      </main>

      <Footer showCallToAction={!isHome} />
      <CookieConsentBanner />
    </div>
  );
};

export default Layout;
