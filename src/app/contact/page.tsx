import React from "react";
import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/data/public-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { ContactClient } from "@/components/contact/contact-client";

export const metadata: Metadata = {
  title: "Contact Namma Auto Mudipu | Call Your Local Auto Driver",
  description:
    "Need an auto in Mudipu? Contact your local autorickshaw driver directly, check estimated fares and arrange advance rides.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Namma Auto Mudipu | Call Your Local Auto Driver",
    description:
      "Call or WhatsApp your local Mudipu auto driver directly for immediate rides or fare enquiries.",
    type: "website",
  },
};

export default async function ContactPage() {
  const data = await getPublicSiteData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${data.business.brand_name}`,
    mainEntity: {
      "@type": "LocalBusiness",
      name: data.business.brand_name,
      telephone: data.business.primary_phone,
      areaServed: data.serviceAreas.map((a) => a.name),
    },
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteHeader business={data.business} />

      <main className="flex-1">
        <ContactClient
          business={data.business}
          driver={data.driver}
          availability={data.availability}
          serviceAreas={data.serviceAreas}
          destinations={data.destinations}
          configuredSiteUrl={process.env.NEXT_PUBLIC_SITE_URL ?? null}
        />
      </main>

      <SiteFooter
        business={data.business}
        serviceAreas={data.serviceAreas}
      />

      <MobileActionBar business={data.business} />
    </div>
  );
}
