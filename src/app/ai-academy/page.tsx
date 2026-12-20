import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import { AcademyClient } from "@/components/academy/AcademyClient";

export const metadata: Metadata = {
  title: "AI Academy — Workshop AI Praktis Rp25.000 | KaryaKita",
  description:
    "Kuasai AI praktis untuk kerja, bisnis & kuliah. Workshop Publik Batch 1 Rp25.000 sekali bayar: sesi live 2,5 jam, rekaman video sepuasnya, Prompt Pack KaryaKita, dan e-sertifikat.",
  alternates: { canonical: "/ai-academy" },
};

/** QRIS ditampilkan hanya jika berkas gambarnya sudah diunggah ke public/images. */
function hasQrisImage(): boolean {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", "images", "qris-karyakita.png"));
  } catch {
    return false;
  }
}

export default function AiAcademyPage() {
  return (
    <main className="animate-page-enter">
      <AcademyClient qrisAvailable={hasQrisImage()} />
    </main>
  );
}
