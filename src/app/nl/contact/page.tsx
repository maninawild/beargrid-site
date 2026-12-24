import type { Metadata } from "next";
import { ContactForm } from "@/components/Forms";
import { Eyebrow } from "@/components/CompanyPagesNl";
import { baseUrl } from "@/data/site";
import { localizedAlternatesFor } from "@/i18n";

export const metadata: Metadata = {
  title: "Contact opnemen | Bear Grid",
  description: "Vertel Bear Grid welk bedrijfs- of technologievraagstuk u wilt oplossen.",
  alternates: localizedAlternatesFor("nl", "/contact"),
  openGraph: {
    type: "website",
    siteName: "Bear Grid",
    locale: "nl_NL",
    alternateLocale: "en_US",
    title: "Contact opnemen met Bear Grid",
    description: "Vertel Bear Grid welk bedrijfs- of technologievraagstuk u wilt oplossen.",
    url: `https://beargridsolutions.com/nl/contact`,
    images: ["/brand/og-logo.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact opnemen met Bear Grid",
    description: "Vertel Bear Grid welk bedrijfs- of technologievraagstuk u wilt oplossen.",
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
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl + "/nl" },
          { "@type": "ListItem", position: 2, name: "Contact", item: baseUrl + "/nl/contact" },
        ],
        inLanguage: "nl-NL",
      }).replace(/</g, "\\u003c") }} />
      <section className="contact-layout">
        <div className="contact-intro">
          <Eyebrow>NEEM CONTACT OP</Eyebrow>
          <h1>Waarmee kunnen we u helpen?</h1>
          <p>Geef ons de korte versie. We beoordelen uw aanvraag en reageren binnen twee werkdagen.</p>
          <a className="contact-alternative" href="https://wa.me/message/4OIGQ3FHUZQSD1" target="_blank" rel="noopener noreferrer">
            Liever via WhatsApp? <span aria-hidden="true">↗</span>
          </a>
        </div>
        <ContactForm locale="nl" />
      </section>
    </main>
  );
}
