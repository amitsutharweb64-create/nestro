"use client";

import Script from "next/script";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ANALYTICS_CONSENT_EVENT,
  canTrackAnalytics,
  flushAnalyticsQueue,
  getGoogleAnalyticsId,
  hasAnalyticsConsent,
  setAnalyticsConsent,
  trackPageView,
} from "@/lib/analytics";

function PageView({ ready }) {
  const pathname = usePathname();
  const previousPathname = useRef(null);

  useEffect(() => {
    if (!ready || !pathname || previousPathname.current === pathname) {
      return;
    }

    if (trackPageView(pathname)) {
      previousPathname.current = pathname;
    }
  }, [pathname, ready]);

  return null;
}

function updateGoogleConsent(granted) {
  if (typeof window.gtag !== "function") {
    return;
  }

  window.gtag("consent", "update", {
    analytics_storage: granted ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
}

export default function GoogleAnalytics({ trackPageViews = true }) {
  const gaId = getGoogleAnalyticsId();
  const [canLoadAnalytics, setCanLoadAnalytics] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const previouslyAllowed = useRef(false);

  useEffect(() => {
    const refreshAnalyticsPermission = () => {
      const allowed = canTrackAnalytics();

      if (!allowed && previouslyAllowed.current) {
        updateGoogleConsent(false);
      }

      previouslyAllowed.current = allowed;
      setCanLoadAnalytics(allowed);
    };

    window.NestroAnalytics = {
      ...(window.NestroAnalytics || {}),
      hasConsent: hasAnalyticsConsent,
      setConsent: setAnalyticsConsent,
    };

    refreshAnalyticsPermission();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, refreshAnalyticsPermission);
    window.addEventListener("storage", refreshAnalyticsPermission);

    return () => {
      window.removeEventListener(
        ANALYTICS_CONSENT_EVENT,
        refreshAnalyticsPermission,
      );
      window.removeEventListener("storage", refreshAnalyticsPermission);
    };
  }, []);

  if (!gaId || !canLoadAnalytics) {
    return null;
  }

  const initializationScript = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){window.dataLayer.push(arguments);}
    window.gtag = window.gtag || gtag;
    gtag("js", new Date());
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("config", ${JSON.stringify(gaId)}, {
      // Page views are emitted once by PageView on App Router navigations.
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
  `;

  return (
    <>
      <Script id="nestro-google-analytics-init" strategy="afterInteractive">
        {initializationScript}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
        onReady={() => {
          updateGoogleConsent(true);
          flushAnalyticsQueue();
          setScriptReady(true);
        }}
      />
      {trackPageViews ? (
        <Suspense fallback={null}>
          <PageView ready={scriptReady} />
        </Suspense>
      ) : null}
    </>
  );
}
