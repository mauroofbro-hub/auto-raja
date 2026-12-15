import React from "react";
import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/data/public-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { HeroSection } from "@/components/home/hero-section";
import { TrustStrip } from "@/components/home/trust-strip";
import { PopularRoutes } from "@/components/home/popular-routes";
import { CategoryGrid } from "@/components/home/category-grid";
import { ServicesSection } from "@/components/home/services-section";
import { DriverSection } from "@/components/home/driver-section";
import { ReviewsSection } from "@/components/home/reviews-section";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicSiteData();
  return {
    title: data.business.seo_title,
    description: data.business.seo_description,
    alternates: {
      canonical: "/",
    },
  };
}

export default async function HomePage() {
  const data = await getPublicSiteData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: data.business.brand_name,
    description: data.business.seo_description,
    telephone: data.business.primary_phone,
    areaServed: data.serviceAreas.map((a) => ({
      "@type": "Place",
      name: a.name,
    })),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mudipu",
      addressRegion: "Karnataka",
      addressCountry: "IN",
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
        <HeroSection
          business={data.business}
          driver={data.driver}
          availability={data.availability}
          content={data.content}
          destinations={data.destinations}
        />

        <TrustStrip />

        <PopularRoutes
          business={data.business}
          destinations={
            data.featuredDestinations.length > 0
              ? data.featuredDestinations
              : data.destinations.slice(0, 4)
          }
        />

        <CategoryGrid categories={data.categories} />

        <ServicesSection services={data.services} />

        <DriverSection driver={data.driver} business={data.business} />

        <ReviewsSection reviews={data.reviews} />
      </main>

      <SiteFooter
        business={data.business}
        serviceAreas={data.serviceAreas}
      />

      <MobileActionBar business={data.business} />
    </div>
  );
}
