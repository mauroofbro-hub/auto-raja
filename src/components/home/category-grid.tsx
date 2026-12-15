"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  HeartPulse,
  GraduationCap,
  Bus,
  TrainFront,
  Plane,
  Landmark,
  ShoppingBag,
  Trees,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import type { DestinationCategory } from "@/types/database";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "map-pin": MapPin,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  bus: Bus,
  "train-front": TrainFront,
  plane: Plane,
  landmark: Landmark,
  "shopping-bag": ShoppingBag,
  trees: Trees,
};

interface CategoryGridProps {
  categories: DestinationCategory[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  const { lang, t } = useLanguage();

  if (categories.length === 0) return null;

  return (
    <section className="border-t border-[#E5E7EB] bg-[#F6F7F8] py-12 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-[#171717]">
            {t.sections.exploreCategoriesTitle}
          </h2>
          <p className="mt-1 text-sm text-[#667085]">
            {t.sections.exploreCategoriesSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.icon_name] ?? MapPin;
            const label = lang === "kn" && cat.name_kn ? cat.name_kn : cat.name;

            return (
              <Link
                key={cat.id}
                href={`/destinations?category=${encodeURIComponent(cat.slug)}`}
                className="inline-flex h-11 items-center gap-2.5 rounded-lg border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#171717] hover:border-[#171717] hover:bg-[#FFC928]/15 transition-colors"
              >
                <Icon className="h-4 w-4 text-[#667085]" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
