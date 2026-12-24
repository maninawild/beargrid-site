import type { Metadata } from "next";
import { ContactForm } from "@/components/Forms";
import { Eyebrow } from "@/components/CompanyPages";
import { baseUrl } from "@/data/site";
import { localizedAlternatesFor } from "@/i18n";

export const metadata: Metadata = {
  title: "Contact | Bear Grid",
  description: "Tell Bear Grid about the business or technology problem you need to solve.",
  alternates: localizedAlternatesFor("en", "/contact"),
  openGraph: {
    type: "website",
    siteName: "Bear Grid",
    locale: "en_US",
    alternateLocale: "nl_NL",
    title: "Contact Bear Grid",
    description: "Tell Bear Grid about the business or technology problem you need to solve.",
    url: `${baseUrl}/contact`,
    images: ["/brand/og-logo.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Bear Grid",
    description: "Tell Bear Grid about the business or technology problem you need to solve.",
    images: ["/brand/og-logo.png"],
  },
};

export default function ContactPage() {
  return (
    <main className="company-main inner-company-page contact-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          { "@type": "ListItem", position: 2, name: "Contact", item: `${baseUrl}/contact` },
        ],
        inLanguage: "en",
      }).replace(/</g, "\\u003c") }} />
      <section className="contact-layout">
        <div className="contact-intro">
          <Eyebrow>LET&apos;S TALK</Eyebrow>
          <h1>What do you need help with?</h1>
          <p>Give us the short version. We will review it and reply within two business days.</p>
          <a className="contact-alternative" href="https://wa.me/message/4OIGQ3FHUZQSD1" target="_blank" rel="noopener noreferrer">
            Prefer WhatsApp? <span aria-hidden="true">↗</span>
          </a>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
