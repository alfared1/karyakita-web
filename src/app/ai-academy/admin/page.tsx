import type { Metadata } from "next";
import { AcademyAdminPanel } from "@/components/academy/AcademyAdminPanel";

export const metadata: Metadata = {
  title: "Panel Admin AI Academy | KaryaKita",
  robots: { index: false, follow: false },
};

export default function AcademyAdminPage() {
  return (
    <main className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8 pb-28 md:pb-12 animate-page-enter">
      <AcademyAdminPanel />
    </main>
  );
}
