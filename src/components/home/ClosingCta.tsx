import Link from "next/link";
import { buildWhatsAppUrl } from "@/config/contacts";
import {
  HOME_BUTTON_GHOST_ON_DARK,
  HOME_BUTTON_ON_DARK,
  HOME_CONTAINER,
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
        <div className="kk-banner-surface relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:p-12 md:p-16">
          <h2
            id="home-closing-title"
            className="mx-auto max-w-2xl font-display text-[30px] font-bold leading-[1.14] tracking-tight text-white text-balance max-md:[text-wrap:wrap] md:text-[44px] md:leading-[1.1]"
          >
            Siap merapikan fondasi digital bisnismu?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#D1E7DF] text-pretty md:text-lg">
            Diskusikan kebutuhanmu tanpa komitmen—tim kami aktif{" "}
            <span className="whitespace-nowrap">Senin–Sabtu</span>,{" "}
            <span className="whitespace-nowrap">09.00–20.00 WIB.</span>
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={WA_URL} target="_blank" rel="noopener noreferrer" className={HOME_BUTTON_ON_DARK}>
              Konsultasi via WhatsApp
            </a>
            <Link href="/konsep-web" prefetch={true} className={HOME_BUTTON_GHOST_ON_DARK}>
              Coba Studio Konsep Web
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
