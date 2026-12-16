"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  Car,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Receipt,
  Settings,
  Sliders,
  X,
} from "lucide-react";
import { createClientSupabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface NavGroup {
  label: string;
  items: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Business Management",
    items: [
      { href: "/admin/rides", label: "Rides & End-of-Day", icon: Car },
      { href: "/admin/bookings", label: "Advance Bookings", icon: CalendarCheck },
      { href: "/admin/finances", label: "Earnings & Expenses", icon: Receipt },
      { href: "/admin/reports", label: "Reports & CSV", icon: BarChart3 },
    ],
  },
  {
    label: "Ride Configuration",
    items: [
      { href: "/admin/destinations", label: "Destinations & Categories", icon: MapPin },
      { href: "/admin/fares", label: "Fare Settings", icon: IndianRupee },
    ],
  },
  {
    label: "Website Management",
    items: [
      { href: "/admin/cms", label: "Pages, Services & Reviews", icon: Globe },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/admin/settings", label: "Driver, Business & SEO", icon: Settings },
    ],
  },
];

export function AdminShell({
  title,
  driverName,
  children,
}: {
  title: string;
  driverName?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const handleLogout = async () => {
    const supabase = createClientSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  };

  const toggleGroup = (label: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <div className="space-y-4">
      {NAV_GROUPS.map((group) => {
        const isCollapsed = Boolean(collapsedGroups[group.label]);
        return (
          <div key={group.label} className="space-y-1">
            <button
              type="button"
              onClick={() => toggleGroup(group.label)}
              className="flex w-full items-center justify-between px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <span>{group.label}</span>
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            {!isCollapsed && (
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-[#FFC928] text-[#171717] font-semibold"
                          : "text-[#E5E7EB] hover:bg-white/10"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F7F8] text-[#171717]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#171717] text-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFC928] text-[#171717] font-bold">
            <Sliders className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">Namma Auto</div>
            <div className="truncate text-[11px] text-[#9CA3AF]">
              {driverName || "Driver Admin"}
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">{renderNavLinks()}</nav>

        <div className="border-t border-white/10 p-3 space-y-1">
          <Link
            href="/"
            target="_blank"
            className="flex h-10 items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-[#D1D5DB] hover:bg-white/10"
          >
            <ExternalLink className="h-4 w-4" />
            <span>View Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-xs font-medium text-red-300 hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-64 pb-20 lg:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-[#171717]">
              {title}
            </h1>
          </div>

          <Link
            href="/"
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#171717] hover:bg-[#F6F7F8]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Public Site</span>
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-[#171717] text-white">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <span className="text-sm font-bold">Admin Menu</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3">
              {renderNavLinks(() => setMobileMenuOpen(false))}
            </nav>
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex h-11 w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-red-300 hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Bar */}
      <nav
        aria-label="Admin Quick Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E7EB] bg-white lg:hidden"
      >
        <div className="grid grid-cols-4 h-16">
          {[
            { href: "/admin", label: "Home", icon: LayoutDashboard },
            { href: "/admin/rides", label: "Rides", icon: Car },
            { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
            { href: "/admin/cms", label: "Website", icon: FolderKanban },
          ].map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  isActive ? "text-[#171717] font-bold bg-[#FFF8DF]" : "text-[#667085]"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
