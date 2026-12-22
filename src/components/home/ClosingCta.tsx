import Link from "next/link";
import { buildWhatsAppUrl } from "@/config/contacts";
import {
  HOME_BUTTON_OUTLINE,
  HOME_BUTTON_PRIMARY,
  HOME_CONTAINER,
  HOME_HEADING,
  HOME_SECTION_Y,
} from "@/components/home/homeStyles";

const WA_URL = buildWhatsAppUrl(
  undefined,
  "Halo KaryaKita, saya ingin berkonsultasi mengenai layanan digital untuk bisnis saya."
);

export function ClosingCta() {
  return (
    <section aria-labelledby="home-closing-title" className={`bg-white ${HOME_SECTION_Y}`}>
      <div className={HOME_CONTAINER}>
        <div className="rounded-3xl border border-[#0F4C3A]/10 bg-[#EEF5F2] px-6 py-10 text-center sm:p-10 md:p-16">
          <h2 id="home-closing-title" className={`${HOME_HEADING} mx-auto max-w-2xl max-md:[text-wrap:wrap]`}>
            Siap merapikan fondasi digital bisnismu?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#4B5563] text-pretty md:text-lg">
            Diskusikan kebutuhanmu tanpa komitmen—tim kami aktif{" "}
            <span className="whitespace-nowrap">Senin–Sabtu</span>,{" "}
            <span className="whitespace-nowrap">09.00–20.00 WIB.</span>
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={WA_URL} target="_blank" rel="noopener noreferrer" className={HOME_BUTTON_PRIMARY}>
              Konsultasi via WhatsApp
            </a>
            <Link href="/konsep-web" prefetch={true} className={HOME_BUTTON_OUTLINE}>
              Coba Studio Konsep Web
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
