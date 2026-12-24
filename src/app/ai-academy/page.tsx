import type { Metadata } from "next";
import { AcademyClient } from "@/components/academy/AcademyClient";

export const metadata: Metadata = {
  title: "AI Academy — Workshop AI Praktis Rp55.000 | KaryaKita",
  description:
    "Kuasai AI praktis untuk kerja, bisnis & kuliah. Workshop Publik Rp55.000 (Early Bird Rp45.000 untuk 30 kursi pertama) sekali bayar: sesi live 2,5 jam, rekaman video sepuasnya, Prompt Pack KaryaKita, dan e-sertifikat.",
  alternates: { canonical: "/ai-academy" },
};

export default function AiAcademyPage() {
  return (
    <main className="animate-page-enter">
      <AcademyClient />
    </main>
  );
}
