"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n";

type Consent = "essential" | "all";
const STORAGE_KEY = "bear-grid-cookie-consent";

export function CookieConsent({ locale = "en" }: { locale?: Locale }) {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [open, setOpen] = useState(false);
  const settings = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const isNl = locale === "nl";

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === "essential" || stored === "all") setConsent(stored);
        else setOpen(true);
      } catch {
        setOpen(true);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  function save(value: Consent) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage can be disabled. Keep this choice in memory for the current page.
    }
    setConsent(value);
    setOpen(false);
    settings.current?.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent("bear-grid-cookie-consent", { detail: value }));
  }

  return (
    <div className="cookie-preferences">
      <button ref={settings} className="cookie-settings-button" type="button" aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          if (!open) requestAnimationFrame(() => title.current?.focus());
        }}
        aria-label={isNl ? (open ? "Cookie-instellingen sluiten" : "Cookie-instellingen openen") : (open ? "Close cookie settings" : "Open cookie settings")}>
        {locale === "nl" ? "Cookie-instellingen" : "Cookie settings"}
      </button>
      {open ? (
        <section className="cookie-panel" aria-labelledby="cookie-title">
          <div>
            <p className="company-eyebrow">{locale === "nl" ? "COOKIEVOORKEUREN" : "COOKIE PREFERENCES"}</p>
            <h2 ref={title} tabIndex={-1} id="cookie-title">{locale === "nl" ? "Uw privacykeuzes" : "Your privacy choices"}</h2>
            <p>
              {locale === "nl" ? <>We gebruiken essentiële opslag om uw keuze te onthouden. Optionele analyses worden alleen na toestemming ingeschakeld. Lees ons <Link href="/nl/cookies">cookiebeleid</Link>.</> : <>We use essential storage to remember your choice. Optional analytics will only be enabled after consent. Read our <Link href="/cookies">Cookie Policy</Link>.</>}
            </p>
          </div>
          <div className="cookie-actions">
            <button type="button" onClick={() => save("essential")}>{locale === "nl" ? "Optionele cookies weigeren" : "Reject optional cookies"}</button>
            <button className="primary" type="button" onClick={() => save("all")}>{locale === "nl" ? "Alles accepteren" : "Accept all"}</button>
          </div>
        </section>
      ) : null}
      <span className="sr-only" aria-live="polite">{consent ? (isNl ? (consent === "all" ? "Alle cookies geaccepteerd" : "Alleen essentiële cookies") : (consent === "all" ? "All cookies accepted" : "Essential cookies only")) : ""}</span>
    </div>
  );
}
