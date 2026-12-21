import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { RouteSplash, SPLASH_BOOT_SCRIPT, SplashScreen } from "@/components/layout/SplashScreen";
import { TopProgressBar } from "@/components/layout/TopProgressBar";
import { Navbar } from "@/components/layout/Navbar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileNav } from "@/components/layout/MobileNav";
import { KaryaKitaConcierge } from "@/components/concierge/KaryaKitaConcierge";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "KaryaKita AI & Venture Studio | Karya Cerdas untuk Pertumbuhan Bersama",
  description:
    "Partner transformasi digital untuk UMKM, bisnis lokal, dan institusi dari Bogor. Website resmi, desain merek, analisis data, konten video, dan pelatihan AI dengan akad syariah transparan.",
  keywords: [
    "KaryaKita",
    "AI Venture Studio Indonesia",
    "Jasa Pembuatan Website UMKM",
    "Workshop AI Indonesia",
    "UI UX Design Studio Bogor",
    "Digitalisasi UMKM",
    "STMIK Tazkia",
  ],
  authors: [{ name: "KaryaKita AI & Venture Studio" }],
  creator: "KaryaKita Studio",
  publisher: "KaryaKita AI & Venture Studio",
  metadataBase: new URL("https://karyakita-ai.vercel.app"),
  openGraph: {
    title: "KaryaKita AI & Venture Studio — Karya Cerdas untuk Pertumbuhan Bersama",
    description:
      "Solusi digital terintegrasi untuk UMKM, institusi, dan talenta muda Indonesia berlandaskan akad syariah transparan.",
    url: "https://karyakita-ai.vercel.app",
    siteName: "KaryaKita AI & Venture Studio",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/images/og-karyakita.png",
        width: 1200,
        height: 630,
        alt: "KaryaKita AI & Venture Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KaryaKita AI & Venture Studio",
    description:
      "Karya Cerdas untuk Pertumbuhan Bersama — Studio digital & pelatihan AI di Bogor.",
    images: ["/images/og-karyakita.png"],
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "KaryaKita AI & Venture Studio",
    url: "https://karyakita-ai.vercel.app",
    logo: "https://karyakita-ai.vercel.app/icon.svg",
    description:
      "Studio digital & pelatihan AI terintegrasi di Bogor oleh 7 mahasiswa Sistem Informasi STMIK Tazkia.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. Raya Dramaga Km. 7, Margajaya, Bogor Barat",
      addressLocality: "Kota Bogor",
      addressRegion: "Jawa Barat",
      postalCode: "16680",
      addressCountry: "ID",
    },
  };

  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${inter.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_BOOT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col karyakita-green-aurora text-[#1D1D1F] antialiased pb-0">
        <ToastProvider>
          <SplashScreen />
          <Suspense fallback={null}>
            <RouteSplash />
          </Suspense>
          <Suspense fallback={null}>
            <TopProgressBar />
          </Suspense>
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          <div className="flex-1 flex flex-col">{children}</div>
          <Suspense fallback={null}>
            <SiteFooter />
          </Suspense>
          <Suspense fallback={null}>
            <MobileNav />
          </Suspense>
          <Suspense fallback={null}>
            <KaryaKitaConcierge />
          </Suspense>
        </ToastProvider>
      </body>
    </html>
  );
}
