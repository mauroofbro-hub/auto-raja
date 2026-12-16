import type { MetadataRoute } from "next";
import { getPublicSiteData } from "@/lib/data/public-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const data = await getPublicSiteData();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/destinations`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/fare-calculator`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/services`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.8 },
  ];

  const destinationRoutes: MetadataRoute.Sitemap = data.destinations.map((dest) => ({
    url: `${baseUrl}/destinations/${dest.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...destinationRoutes];
}
