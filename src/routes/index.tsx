import { createFileRoute } from "@tanstack/react-router";
import { TopNav } from "@/components/app/TopNav";
import { Hero } from "@/components/app/Hero";
import { Builder } from "@/components/app/Builder";
import { Identity } from "@/components/app/Identity";
import { JerseyStudio } from "@/components/app/JerseyStudio";
import { MascotSection } from "@/components/app/MascotSection";
import { AnthemSection } from "@/components/app/AnthemSection";
import { SquadBuilder } from "@/components/app/SquadBuilder";
import { Strategy } from "@/components/app/Strategy";
import { DemoShowcase } from "@/components/app/DemoShowcase";
import { HowItWorks } from "@/components/app/HowItWorks";
import { Integrations } from "@/components/app/Integrations";
import { FAQ } from "@/components/app/FAQ";
import { Footer } from "@/components/app/Footer";

export const Route = createFileRoute("/")({ component: Index });

function Index() {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main id="main">
        <Hero />
        <Builder />
        <Identity />
        <JerseyStudio />
        <MascotSection />
        <AnthemSection />
        <SquadBuilder />
        <Strategy />
        <DemoShowcase />
        <HowItWorks />
        <Integrations />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
