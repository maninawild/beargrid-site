"use client";

import { FormEvent, useContext, useRef, useState } from "react";
import { attributionFields, budgets, openBudget, services } from "@/data/enquiry";
import { ContactQuery } from "@/components/ContactQuery";
import type { Locale } from "@/i18n";

type State = { status: "idle" | "loading" | "success" | "error"; message: string };

export function ContactForm({ locale = "en" }: { locale?: Locale }) {
  const isNl = locale === "nl";
  const [state, setState] = useState<State>({ status: "idle", message: "" });
  const [startedAt] = useState(() => Date.now());
  const sending = useRef(false);
  const params = new URLSearchParams(useContext(ContactQuery));
  const selected = services.find((pair) => pair.includes(params.get("service") ?? ""));
  const advisory = params.get("intent") === "investor" ? services.find(([en]) => en === "Executive Advisory") : undefined;
  const initialNeed = (selected ?? advisory)?.[isNl ? 1 : 0];
  const [need, setNeed] = useState<string>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    sending.current = true;
    setState({ status: "loading", message: "" });
    const params = new URLSearchParams(window.location.search);
    const attribution = Object.fromEntries(
      attributionFields
        .map((key) => [key, params.get(key)?.slice(0, 200)])
        .filter((entry): entry is [string, string] => Boolean(entry[1])),
    );
    const payload = {
      ...Object.fromEntries(new FormData(form).entries()),
      ...attribution,
      locale,
      startedAt,
    };
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => null) as { message?: string } | null;
      if (!response.ok || !data?.message) {
        setState({ status: "error", message: data?.message || (isNl ? "Uw gegevens zijn bewaard op deze pagina. Probeer het opnieuw." : "Your details are still on this page. Please try again.") });
        sending.current = false;
        return;
      }
      setState({ status: "success", message: data.message || (isNl ? "Bedankt. Uw projectgegevens zijn verzonden." : "Thank you. Your project details have been sent.") });
    } catch {
      setState({ status: "error", message: isNl ? "Controleer uw internetverbinding en probeer het opnieuw." : "Check your internet connection and try again." });
      sending.current = false;
    }
  }

  if (state.status === "success") {
    return (
      <div className="form-success" role="status" aria-live="polite" tabIndex={-1} ref={(el) => { el?.focus(); }}>
        <span>{isNl ? "Bericht ontvangen" : "Message received"}</span>
        <h2>{isNl ? "Bedankt." : "Thank you."}</h2>
        <p>{isNl ? "We hebben uw aanvraag ontvangen en nemen binnenkort contact met u op." : "We have received your enquiry and will contact you shortly."}</p>
        <a className="text-link" href="https://wa.me/message/4OIGQ3FHUZQSD1" target="_blank" rel="noreferrer">
          {isNl ? "Stuur ons een bericht via WhatsApp" : "Message us on WhatsApp"}
        </a>
      </div>
    );
  }

  return (
    <form method="post" onSubmit={onSubmit} className="contact-form" aria-describedby="contact-form-note">
      <noscript>
        <style>{".contact-form > :not(noscript) { display: none; }"}</style>
        <p>{isNl ? "Zonder JavaScript kunt u ons e-mailen." : "With JavaScript disabled, please email us."}</p>
        <a className="text-link" href="mailto:office@beargridsolutions.com">office@beargridsolutions.com</a>
      </noscript>
      <p id="contact-form-note">{isNl ? "Zeven korte vragen. Alle velden zijn verplicht." : "Seven short questions. All fields are required."}</p>
      <label>
        {isNl ? "Naam" : "Name"}
        <input required name="name" autoComplete="name" maxLength={120} />
      </label>
      <label>
        {isNl ? "Bedrijf" : "Company"}
        <input required name="company" autoComplete="organization" maxLength={160} />
      </label>
      <label>
        {isNl ? "Waarmee kunnen we u helpen?" : "What do you need help with?"}
        <select required name="need" value={need ?? initialNeed ?? ""} onChange={(event) => setNeed(event.target.value)}>
          <option value="">{isNl ? "Maak een keuze" : "Select one"}</option>
          {services.map(([en, nl]) => <option key={en}>{isNl ? nl : en}</option>)}
        </select>
      </label>
      <label>
        {isNl ? "Beschrijf uw vraagstuk" : "Describe your challenge"}
        <span aria-hidden="true" id="message-hint">{isNl ? "Minimaal 20 tekens" : "At least 20 characters"}</span>
        <textarea required name="message" aria-describedby="message-hint" rows={5} minLength={20} maxLength={2000} />
      </label>
      <label>
        Budget
        <select required name="budget" defaultValue="">
          <option value="" disabled>{isNl ? "Maak een keuze" : "Select one"}</option>
          {budgets.map((budget) => <option key={budget}>{budget}</option>)}
          <option>{openBudget[isNl ? 1 : 0]}</option>
        </select>
      </label>
      <label>
        {isNl ? "Gewenste planning" : "Desired timeline"}
        <input required name="timeline" maxLength={160} placeholder={isNl ? "Bijvoorbeeld: binnen 6 weken" : "For example: within 6 weeks"} />
      </label>
      <label>
        {isNl ? "E-mailadres" : "Email"}
        <input required type="email" name="email" autoComplete="email" maxLength={200} />
      </label>
      <label className="form-trap" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" disabled={state.status === "loading"}>
        {state.status === "loading" ? (isNl ? "Bezig met verzenden…" : "Sending…") : (isNl ? "Aanvraag verzenden" : "Send enquiry")}
      </button>
      {state.status === "error" ? (
        <p className="form-error" role="alert">{state.message}</p>
      ) : null}
    </form>
  );
}

export function JobForm() {
  return <ContactForm />;
}
