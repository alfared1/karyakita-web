import { HashRedirector } from "@/components/layout/HashRedirector";
import { HomeHero } from "@/components/home/HomeHero";
import { TrustStrip } from "@/components/home/TrustStrip";
import { ServicesBento } from "@/components/home/ServicesBento";
import { StudioHighlight } from "@/components/home/StudioHighlight";
import { WorkflowSummary } from "@/components/home/WorkflowSummary";
import { NewsroomSection } from "@/components/home/NewsroomSection";
import { ClosingCta } from "@/components/home/ClosingCta";

export default function HomePage() {
  return (
    // -mb-10 meniadakan mt-10 footer supaya latar putih bagian penutup langsung bertemu footer.
    <main className="-mb-10">
      <HashRedirector />
      <HomeHero />
      <TrustStrip />
      <ServicesBento />
      <StudioHighlight />
      <WorkflowSummary />
      <NewsroomSection />
      <ClosingCta />
    </main>
  );
}
