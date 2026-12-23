import type { Metadata } from "next";
import { DemoDashboard } from "@/components/demo-dashboard/DemoDashboard";

const TITLE = "Demo Dashboard Real-Time — KaryaKita AI";
const DESCRIPTION =
  "Coba langsung dashboard monitoring interaktif untuk yayasan, lembaga, dan usaha: KPI real-time, arus kas, persetujuan program, pemantauan unit & stok, hingga laporan siap cetak.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/demo-dashboard" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://karyakita-ai.vercel.app/demo-dashboard",
    siteName: "KaryaKita AI & Venture Studio",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/images/og-karyakita.png", width: 1200, height: 630, alt: "Demo Dashboard Real-Time KaryaKita AI" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/og-karyakita.png"],
  },
};

export default function DemoDashboardPage() {
  return <DemoDashboard />;
}
