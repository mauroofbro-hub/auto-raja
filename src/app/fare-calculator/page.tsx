import React from "react";
import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/data/public-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { FareCalculatorClient } from "@/components/fare-calculator/fare-calculator-client";

export const metadata: Metadata = {
  title: "Auto Fare Calculator in Mudipu | Namma Auto Mudipu",
  description:
    "Calculate estimated auto fares from Mudipu to nearby villages, hospitals, colleges, bus stands, and railway stations. Supports one-way, round-trip, and waiting charges.",
  alternates: {
    canonical: "/fare-calculator",
  },
  openGraph: {
    title: "Auto Fare Calculator in Mudipu | Namma Auto Mudipu",
    description:
      "Know your auto fare before you ride. Transparent local autorickshaw fare estimates in Mudipu, Mangalore.",
    type: "website",
  },
};

export default async function FareCalculatorPage() {
  const data = await getPublicSiteData();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader business={data.business} />

      <main className="flex-1">
        <FareCalculatorClient
          business={data.business}
          driver={data.driver}
          fareSettings={data.fareSettings}
          destinations={data.destinations}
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
