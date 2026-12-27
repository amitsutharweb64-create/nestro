"use client";

import { useSyncExternalStore } from "react";
import {
  ANALYTICS_CONSENT_EVENT,
  getAnalyticsConsentChoice,
  getGoogleAnalyticsId,
  isDoNotTrackEnabled,
  setAnalyticsConsent,
} from "@/lib/analytics";

function subscribe(onChange) {
  window.addEventListener(ANALYTICS_CONSENT_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(ANALYTICS_CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function shouldAskForConsent() {
  return (
    Boolean(getGoogleAnalyticsId()) &&
    !isDoNotTrackEnabled() &&
    getAnalyticsConsentChoice() === null
  );
}

export default function ConsentBanner() {
  // The server never renders the banner; the browser decides after hydration.
  const visible = useSyncExternalStore(
    subscribe,
    shouldAskForConsent,
    () => false,
  );

  if (!visible) {
    return null;
  }

  return (
    <section
      aria-label="Cookie consent"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl bg-stone-900 p-5 text-stone-300 shadow-xl sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm leading-relaxed">
        We use Google Analytics cookies to see how people use our store. They
        stay off unless you accept.
      </p>
      <div className="flex shrink-0 gap-3">
        <button
          type="button"
          onClick={() => setAnalyticsConsent(false)}
          className="flex-1 cursor-pointer rounded-full border border-stone-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => setAnalyticsConsent(true)}
          className="flex-1 cursor-pointer rounded-full bg-amber-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-amber-600"
        >
          Accept
        </button>
      </div>
    </section>
  );
}
