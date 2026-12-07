import { useEffect } from "react";
import { useSite } from "./i18n";
import { scrollToSection } from "./lib/site";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Releases } from "./components/Releases";
import { HowItWorks } from "./components/HowItWorks";
import { UseCases } from "./components/UseCases";
import { Scenarios } from "./components/Scenarios";
import { Topology } from "./components/Topology";
import { Value } from "./components/Value";
import { Capabilities, Comparison } from "./components/Comparison";
import { Pecs } from "./components/Pecs";
import { Trust } from "./components/Trust";
import { Examples } from "./components/Examples";
import { Quickstart } from "./components/Quickstart";
import { VerificationMatrix } from "./components/VerificationMatrix";
import { Docs } from "./components/Docs";
import { Footer } from "./components/Footer";

function Ambient() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 scene" />
      <div className="absolute inset-x-0 top-0 h-[1100px] scene-grid opacity-70" />
      <div className="noise-overlay absolute inset-0 opacity-[0.035] mix-blend-soft-light" />
      <div className="absolute -left-40 top-[6%] h-[520px] w-[520px] rounded-full bg-brand-500/[0.12] blur-[160px]" />
      <div className="absolute right-[-8%] top-[28%] h-[460px] w-[460px] rounded-full bg-brand-400/[0.07] blur-[150px]" />
      <div className="absolute bottom-[4%] left-[30%] h-[420px] w-[620px] rounded-full bg-signal-500/[0.035] blur-[170px]" />
    </div>
  );
}

export function App() {
  const { t } = useSite();

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      if (hash === "top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (hash.startsWith("docs/")) {
        scrollToSection("docs", false);
        return;
      }
      if (document.getElementById(hash)) {
        scrollToSection(hash, false);
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  return (
    <div id="top" data-glisse-backdrop className="relative min-h-screen overflow-x-clip">
      <Ambient />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-500 focus:px-4 focus:py-2 focus:font-mono focus:text-[12px] focus:text-white"
      >
        {t.nav.skipToContent}
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Releases />
        <HowItWorks />
        <UseCases />
        <Scenarios />
        <Topology />
        <Value />
        <Capabilities />
        <Comparison />
        <Pecs />
        <Trust />
        <Examples />
        <Quickstart />
        <VerificationMatrix />
        <Docs />
      </main>
      <Footer />
    </div>
  );
}
