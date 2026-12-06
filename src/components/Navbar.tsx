import { useEffect, useRef, useState } from "react";
import { Button, SegmentedControl, Sheet } from "glisse";
import { useSite } from "../i18n";
import type { SectionId } from "../content/types";
import { GITHUB_URL, scrollToSection } from "../lib/site";
import {
  ArrowUpRight,
  BrandMark,
  ChevronDown,
  Github,
  Globe,
  MenuIcon,
} from "./Icons";

const SECTION_IDS: SectionId[] = [
  "overview",
  "how",
  "usecases",
  "value",
  "capabilities",
  "pecs",
  "trust",
  "examples",
  "quickstart",
  "docs",
];

function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>("overview");

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const marker = window.scrollY + window.innerHeight * 0.34;
      let current: SectionId = "overview";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= marker) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return active;
}

function EcosystemMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useSite();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative hidden xl:block" ref={root}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="focus-ring flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium text-white/62 transition hover:bg-white/[0.055] hover:text-white"
      >
        <Globe size={15} className="text-brand-300/80" />
        {t.nav.ecosystem.label}
        <ChevronDown
          size={14}
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        role="menu"
        aria-label={t.nav.ecosystem.title}
        className={`glass-panel-deep absolute right-0 top-full z-50 mt-2.5 w-[352px] origin-top-right rounded-2xl p-2 transition duration-200 ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-[0.98] opacity-0"
        }`}
        inert={!open}
      >
        <div className="px-3 pb-2 pt-2">
          <div className="mono-label">{t.nav.ecosystem.title}</div>
          <p className="mt-1 text-[12px] leading-relaxed text-white/45">{t.nav.ecosystem.note}</p>
        </div>
        <div className="space-y-0.5">
          {t.nav.ecosystem.items.map((item) => (
            <a
              key={item.name}
              role="menuitem"
              href={item.url}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="focus-ring group flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/[0.07]"
            >
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-[11px] text-brand-200">
                {item.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-white/90">{item.name}</span>
                  <span className="chip !px-1.5 !py-0 !text-[9px] !leading-4 text-brand-200/80">
                    {item.tag}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] text-white/40">
                  {item.description}
                </span>
              </span>
              <ArrowUpRight
                size={14}
                className="mt-1 shrink-0 text-white/25 transition group-hover:text-brand-300"
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Navbar() {
  const { t, locale, setLocale } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [locale]);

  const go = (id: SectionId) => {
    setMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
          scrolled
            ? "border-b border-white/[0.07] bg-[#05060b]/78 backdrop-blur-2xl"
            : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#overview"
            onClick={(event) => {
              event.preventDefault();
              go("overview");
            }}
            className="focus-ring flex shrink-0 items-center gap-2.5 rounded-xl"
            aria-label="POPOPX Embedded"
          >
            <BrandMark size={32} />
            <span className="hidden text-[15px] font-semibold tracking-[-0.01em] text-white sm:block">
              POPOPX
              <span className="ml-1.5 font-normal text-white/38">{t.nav.suffix}</span>
            </span>
          </a>

          <nav
            aria-label="Primary"
            className="ml-1 hidden items-center gap-0 xl:flex xl:ml-2"
          >
            {t.nav.links.map((link) => {
              const current = active === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    go(link.id);
                  }}
                  aria-current={current ? "true" : undefined}
                  className={`focus-ring relative whitespace-nowrap rounded-full px-2.5 py-2 text-[12.5px] font-medium transition xl:px-3 xl:text-[13px] ${
                    current
                      ? "bg-white/[0.065] text-white"
                      : "text-white/58 hover:bg-white/[0.04] hover:text-white/90"
                  }`}
                >
                  {link.label}
                  {current ? (
                    <span className="absolute inset-x-3 -bottom-[1px] h-px bg-gradient-to-r from-transparent via-brand-400/90 to-transparent" />
                  ) : null}
                </a>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <EcosystemMenu />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub repository"
              title={t.nav.github}
              className="focus-ring hidden h-9 w-9 place-items-center rounded-full text-white/55 transition hover:bg-white/[0.065] hover:text-white 2xl:grid"
            >
              <Github size={18} />
            </a>
            <SegmentedControl
              className="hidden sm:flex"
              size="sm"
              value={locale}
              onValueChange={(value) => setLocale(value === "zh" ? "zh" : "en")}
              items={[
                { value: "en", label: t.nav.languageOptions.en },
                { value: "zh", label: t.nav.languageOptions.zh },
              ]}
            />
            <span className="xl:hidden">
              <Button
                variant="glass"
                size="md"
                icon={<MenuIcon size={18} />}
                aria-label={t.nav.openMenu}
                onClick={() => setMenuOpen(true)}
              />
            </span>
          </div>
        </div>
      </header>

      <Sheet
        open={menuOpen}
        onOpenChange={setMenuOpen}
        title={t.nav.menuTitle}
        closeButton
        fullWidth
        snapPoints={[0.86, 1]}
      >
        <div className="space-y-5 px-5 pb-10 pt-2">
          <p className="-mt-1 text-[12.5px] leading-relaxed text-white/45">{t.nav.menuDescription}</p>
          <nav aria-label="Mobile" className="overflow-hidden rounded-2xl border border-white/[0.08]">
            {t.nav.links.map((link, index) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  go(link.id);
                }}
                className={`focus-ring flex items-center justify-between px-4 py-3.5 transition hover:bg-white/[0.06] ${
                  index > 0 ? "border-t border-white/[0.06]" : ""
                }`}
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] text-brand-300/70">
                    0{index + 1}
                  </span>
                  <span className="text-[14px] font-medium text-white/85">{link.label}</span>
                </span>
                <ChevronDown size={15} className="-rotate-90 text-white/25" />
              </a>
            ))}
          </nav>

          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="mono-label">{t.nav.ecosystem.title}</div>
            <p className="mt-1 text-[11.5px] text-white/40">{t.nav.ecosystem.note}</p>
            <div className="mt-3 grid gap-1">
              {t.nav.ecosystem.items.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="focus-ring flex items-center justify-between rounded-lg px-2 py-2 text-[13px] text-white/70 transition hover:bg-white/[0.055] hover:text-white"
                >
                  <span>{item.name}</span>
                  <ArrowUpRight size={14} className="text-white/25" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <SegmentedControl
              size="md"
              value={locale}
              onValueChange={(value) => setLocale(value === "zh" ? "zh" : "en")}
              items={[
                { value: "en", label: t.nav.languageOptions.en },
                { value: "zh", label: t.nav.languageOptions.zh },
              ]}
            />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[12.5px] text-white/70 transition hover:bg-white/[0.08] hover:text-white"
            >
              <Github size={15} />
              {t.nav.github}
            </a>
          </div>
        </div>
      </Sheet>
    </>
  );
}
