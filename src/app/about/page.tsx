import React from "react";
import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/data/public-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { AboutClient } from "@/components/about/about-client";

export const metadata: Metadata = {
  title: "About Namma Auto Mudipu | Your Local Auto Driver",
  description:
    "Meet your local auto driver in Mudipu. Explore nearby service areas, check estimated auto fares and contact Namma Auto Mudipu directly.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Namma Auto Mudipu | Your Local Auto Driver",
    description:
      "Local autorickshaw service in Mudipu, Mangalore. Transparent fare estimates and direct driver contact.",
    type: "website",
  },
};

export default async function AboutPage() {
  const data = await getPublicSiteData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${data.business.brand_name}`,
    description:
      "Meet your local auto driver in Mudipu. Explore nearby service areas, check estimated auto fares and contact Namma Auto Mudipu directly.",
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
        <AboutClient
          business={data.business}
          driver={data.driver}
          content={data.content}
          serviceAreas={data.serviceAreas}
          destinations={data.destinations}
          reviews={data.reviews}
          vehiclePhotos={data.vehiclePhotos}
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
