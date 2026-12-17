import { useEffect } from "react";
import { useRouter } from "next/router";
import Script from "next/script";

// Order matters: tokens → base → utilities → components, then feature stylesheets.
import "../styles/tokens.css";
import "../styles/base.css";
import "../styles/utilities.css";
import "../styles/components.css";
import "../styles/nav.css";
import "../styles/chat.css";
import "../styles/search.css";

import MobileNav from "../components/MobileNav";
import SideNavCollapsible from "../components/SideNavCollapsible";
import DotGlow from "../components/DotGlow";
import SearchOverlay from "../components/SearchOverlay";
import { useFontToggle } from "../components/FontSwitch";
import { timelineRedirect } from "../lib/timeline-host";
import { inter, inconsolata } from "../lib/fonts";

const gaMeasurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.GA_MEASUREMENT_ID;

const MyApp = ({ Component, pageProps }) => {
  // Registers the ⌥+S font-toggle shortcut app-wide. No visible affordance;
  // the shortcut is discoverable via the Commands modal (⌥+/).
  useFontToggle();

  const router = useRouter();
  // The timeline is a standalone page: no navigation, just its own home button.
  const standalone = router.pathname === "/timeline";

  // Keep the timeline subdomain and the main site apart on client-side
  // navigation too (see lib/timeline-host.js).
  useEffect(() => {
    const onStart = (url) => {
      const target = timelineRedirect(window.location.hostname, url);
      if (target) window.location.assign(target);
    };
    router.events.on("routeChangeStart", onStart);
    return () => router.events.off("routeChangeStart", onStart);
  }, [router.events]);

  return (
    <>
      {/* Hand the self-hosted font names to the --font-* tokens (tokens.css). */}
      <style jsx global>{`
        :root {
          --font-sans: ${inter.style.fontFamily};
          --font-mono: ${inconsolata.style.fontFamily};
        }
      `}</style>
      <DotGlow />
      <SearchOverlay />
      <div className="s-shell">
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}');
              `}
            </Script>
          </>
        )}
        {!standalone && <SideNavCollapsible />}
        {!standalone && <MobileNav />}
        <main className="layout s-main">
          <Component {...pageProps} />
        </main>
      </div>
    </>
  );
};

export default MyApp;
