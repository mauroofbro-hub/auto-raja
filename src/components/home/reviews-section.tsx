"use client";

import React from "react";
import { Star } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import type { CustomerReview } from "@/types/database";

interface ReviewsSectionProps {
  reviews: CustomerReview[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  const { lang, t } = useLanguage();

  // Hide completely if no genuine approved reviews are available
  if (!reviews || reviews.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-[#E5E7EB] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-[#171717] mb-6">
          {t.sections.reviewsTitle}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
            const comment =
              lang === "kn" && review.comment_kn
                ? review.comment_kn
                : review.comment;
            return (
              <article
                key={review.id}
                className="rounded-xl border border-[#E5E7EB] bg-[#F6F7F8] p-5 space-y-3"
              >
                <div className="flex items-center gap-1 text-[#FFC928]" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#171717]">
                  &ldquo;{comment}&rdquo;
                </p>
                <div className="text-xs font-medium text-[#667085]">
                  {review.customer_name}
                  {review.area ? ` · ${review.area}` : ""}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
