import type { Metadata } from "next";
import { Inter, Noto_Sans_Kannada } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/providers/language-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-kannada",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Namma Auto Mudipu | Local Autorickshaw Service in Mudipu",
    template: "%s | Namma Auto Mudipu",
  },
  description:
    "Check auto fares, explore nearby destinations, and contact your local autorickshaw driver in Mudipu, Mangalore.",
  keywords: [
    "Auto rickshaw in Mudipu",
    "Mudipu auto service",
    "Auto booking in Mudipu",
    "Mudipu auto fare",
    "Mudipu to Konaje auto",
    "Mudipu to Deralakatte auto",
    "Mudipu local transportation",
  ],
  openGraph: {
    title: "Namma Auto Mudipu | Local Autorickshaw Service",
    description:
      "Check auto fares, explore nearby destinations, and contact your local autorickshaw driver directly in Mudipu.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${notoKannada.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#FFFFFF] text-[#171717]">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
