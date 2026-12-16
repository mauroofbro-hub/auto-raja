"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X, Globe } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { buildTelHref, cn } from "@/lib/utils";
import type { BusinessSettings } from "@/types/database";

interface SiteHeaderProps {
  business: BusinessSettings;
}

export function SiteHeader({ business }: SiteHeaderProps) {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/destinations", label: t.nav.destinations },
    { href: "/fare-calculator", label: t.nav.fareCalculator },
    { href: "/services", label: t.nav.services },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];

  const brandName =
    lang === "kn" && business.brand_name_kn
      ? business.brand_name_kn
      : business.brand_name;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-2.5 focus-visible:outline-2 focus-visible:outline-[#171717] rounded-lg min-w-0 shrink"
        >
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-[#FFC928] text-[#171717] border border-[#E6B21A] shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M5 17h14v-5l-2-5H7L5 12v5Z" />
              <path d="M7 12h10" />
              <circle cx="7.5" cy="17.5" r="1.5" />
              <circle cx="16.5" cy="17.5" r="1.5" />
              <path d="M12 7v5" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="truncate text-sm sm:text-base font-bold tracking-tight text-[#171717] leading-tight">
              {brandName}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#667085] leading-tight whitespace-nowrap">
              Mudipu, Mangalore
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-1"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3.5 py-2 text-sm font-medium transition-colors border-b-2",
                  isActive
                    ? "border-[#FFC928] text-[#171717] font-semibold"
                    : "border-transparent text-[#667085] hover:text-[#171717]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Language Toggle */}
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "kn" : "en")}
            aria-label="Switch language between English and Kannada"
            className="inline-flex h-9 sm:h-10 items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 sm:px-3 text-xs sm:text-sm font-medium text-[#171717] hover:bg-[#F6F7F8] cursor-pointer whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#667085] shrink-0" />
            <span>{lang === "en" ? "ಕನ್ನಡ" : "EN"}</span>
          </button>

          {/* Primary Call Auto CTA */}
          <a
            href={buildTelHref(business.primary_phone)}
            aria-label={`Call Auto ${business.primary_phone}`}
            className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg bg-[#FFC928] px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#171717] border border-[#E6B21A] hover:bg-[#F0B814] transition-colors whitespace-nowrap shrink-0"
          >
            <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span>{t.nav.callAuto}</span>
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#171717] lg:hidden cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 py-3 lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex h-11 items-center rounded-lg px-3.5 text-base font-medium",
                    isActive
                      ? "bg-[#FFC928] text-[#171717] font-semibold"
                      : "text-[#171717] hover:bg-[#F6F7F8]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
