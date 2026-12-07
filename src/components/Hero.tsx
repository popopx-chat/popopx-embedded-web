import { useMemo } from "react";
import { Button } from "glisse";
import { useSite } from "../i18n";
import { mobileProfileBadge, scrollToSection } from "../lib/site";
import { ArrowRight, Check, ChevronDown, Github, Shield } from "./Icons";
import { Reveal } from "./ui";

function PassportPattern({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 11;
    const out: boolean[] = [];
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const code = seed.charCodeAt((x * 7 + y * 3) % seed.length);
        const finder =
          (x < 3 && y < 3) ||
          (x > size - 4 && y < 3) ||
          (x < 3 && y > size - 4);
        out.push(finder || ((code >> ((x + y) % 7)) & 1) === 1);
      }
    }
    return out;
  }, [seed]);

  return (
    <div
      aria-hidden="true"
      className="grid aspect-square w-[74px] shrink-0 grid-cols-11 gap-[2px] rounded-xl border border-white/10 bg-white/[0.03] p-1.5"
    >
      {cells.map((on, index) => (
        <span
          key={index}
          className={`rounded-[1px] ${on ? "bg-brand-200/85" : "bg-white/[0.045]"}`}
        />
      ))}
    </div>
  );
}

export function Hero() {
  const { t, locale } = useSite();
  const p = t.hero.passport;
  const zh = locale === "zh";
  const mp = mobileProfileBadge(locale);

  return (
    <section id="overview" className="relative overflow-hidden pb-20 pt-28 sm:pt-32 lg:pb-28 lg:pt-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-brand-500/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-52 h-[420px] w-[420px] rounded-full bg-brand-400/10 blur-[120px]"
      />

      <div className="relative mx-auto grid max-w-[1280px] items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8">
        <div>
          <Reveal>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-brand-400/25 bg-brand-500/[0.12] !text-brand-200">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-400 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal-400" />
                </span>
                {t.hero.badge}
              </span>
              <button
                type="button"
                onClick={() => {
                  window.location.hash = "docs/mobile-integration";
                  scrollToSection("docs", false);
                }}
                aria-label={t.hero.mobileProfile.openChapter}
                className="focus-ring chip border-signal-500/30 bg-signal-500/[0.07] !text-signal-300 transition hover:border-signal-400/50 hover:!text-signal-200"
              >
                {mp.label} · Mobile Profile {mp.version} · {mp.statusShort}
              </button>
              <span className="chip border-white/[0.1] !text-white/40">
                {t.hero.mobileProfile.verification} · {mp.verification}
              </span>
            </div>
          </Reveal>

          <Reveal delay={60}>
            <h1 className="mt-7 text-[clamp(2.55rem,5.2vw,4.6rem)] font-semibold leading-[1.015] tracking-[-0.035em] text-[#f7f7ff]">
              <span className="block">{t.hero.titleLine1}</span>
              <span className="block text-white/82">{t.hero.titleLine2}</span>
              <span className="text-gradient block pb-1">{t.hero.titleAccent}</span>
            </h1>
          </Reveal>

          <Reveal delay={120}>
            <p className="mt-6 max-w-2xl border-l-2 border-brand-500/60 pl-4 text-[14px] font-medium leading-relaxed text-brand-100/90 sm:text-[15px]">
              {t.hero.tagline}
            </p>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-5 max-w-xl text-pretty text-[15px] leading-relaxed text-mist-300">
              {t.hero.description}
            </p>
          </Reveal>

          <Reveal delay={220}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                variant="filled"
                size="lg"
                tint="#5856d6"
                icon={<ArrowRight size={17} />}
                onClick={() => scrollToSection("quickstart")}
              >
                {t.hero.primaryCta}
              </Button>
              <Button
                variant="glass"
                size="lg"
                icon={<Shield size={17} />}
                onClick={() => scrollToSection("pairing")}
              >
                {t.hero.secondaryCta}
              </Button>
              <a
                href="https://github.com/popopx-chat/popopx-embedded"
                target="_blank"
                rel="noreferrer noopener"
                className="focus-ring ml-1 inline-flex items-center gap-2 rounded-full px-2 py-2 text-[13px] text-white/55 transition hover:text-white"
              >
                <Github size={16} />
                {t.hero.tertiaryCta}
              </a>
            </div>
          </Reveal>

          <Reveal delay={280}>
            <p className="mt-7 flex items-start gap-2 text-[12px] leading-relaxed text-white/38">
              <Check size={14} className="mt-0.5 shrink-0 text-signal-400/80" />
              {t.hero.trustLine}
            </p>
          </Reveal>

          <Reveal delay={340}>
            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-white/[0.08] pt-8 sm:grid-cols-4">
              {t.hero.stats.map((stat) => (
                <div key={stat.label}>
                  <dd className="text-[28px] font-semibold leading-none tracking-tight text-[#f2f2ff]">
                    {stat.value}
                  </dd>
                  <dt className="mt-2 text-[12px] font-medium text-white/60">{stat.label}</dt>
                  <p className="mt-1 text-[11px] leading-snug text-white/32">{stat.sub}</p>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal delay={200} className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-x-8 -bottom-6 top-12 rounded-[36px] bg-brand-500/25 blur-3xl"
            />
            <div className="glass-panel relative overflow-hidden rounded-[30px] p-5 sm:p-7">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.5]"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-transparent via-brand-400/[0.07] to-transparent"
              />

              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <span className="mono-label !text-[10px]">{p.label}</span>
                  <span className="chip border-brand-400/25 bg-brand-500/10 !text-[10px] !text-brand-200">
                    {p.chip}
                  </span>
                </div>

                <div className="mt-6 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="mono-label !text-[9.5px]">{p.serialCaption}</div>
                    <div className="mt-1.5 break-all font-mono text-[13px] tracking-[0.04em] text-white/90 sm:text-[14.5px]">
                      {p.serial}
                    </div>
                  </div>
                  <PassportPattern seed={p.serial} />
                </div>

                <div className="mt-6 rounded-2xl border border-signal-500/20 bg-signal-500/[0.055] p-4">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-signal-400" />
                      <span className="relative h-2 w-2 rounded-full bg-signal-400" />
                    </span>
                    <span className="font-mono text-[12px] font-medium tracking-[0.14em] text-signal-300">
                      {p.status}
                    </span>
                    <Shield size={15} className="ml-auto text-signal-400/70" />
                  </div>
                  <p className="mt-1.5 font-mono text-[10.5px] text-signal-300/55">{p.statusNote}</p>
                </div>

                <dl className="mt-5 divide-y divide-white/[0.055]">
                  {p.fields.map((field) => (
                    <div key={field.k} className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="text-[11.5px] text-white/38">{field.k}</dt>
                      <dd className="text-right font-mono text-[11.5px] text-white/78">{field.v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                  <span className="flex items-center gap-2 text-[10px] text-white/32">
                    <Check size={12} className="text-signal-400/80" />
                    {p.footer}
                  </span>
                  <span className="text-right">
                    <span className="mono-label block !text-[8.5px]">{p.governed}</span>
                    <span className="mt-0.5 block font-mono text-[10px] text-brand-200/80">
                      {p.governedValue}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute -left-4 -top-12 hidden rounded-xl border border-white/10 bg-[#0a0b15]/90 px-3 py-2 shadow-xl backdrop-blur-xl lg:block">
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                Noise XX · 3 messages
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-brand-400" />
                <span className="h-1 w-1 rounded-full bg-brand-400" />
                <span className="h-1 w-1 rounded-full bg-signal-400" />
                <span className="ml-1 font-mono text-[9.5px] text-white/55">
                  {zh ? "1.5 RTT · 发起方" : "1.5 RTT · initiator"}
                </span>
              </div>
            </div>

            <div className="pointer-events-none absolute -bottom-12 -right-4 hidden rounded-xl border border-white/10 bg-[#0a0b15]/90 px-3 py-2 shadow-xl backdrop-blur-xl lg:block">
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                {zh ? "接收环形缓冲" : "RX ring"}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-signal-400" />
                <span className="font-mono text-[9.5px] text-white/55">
                  {zh ? "8 KiB · 约 8 个满帧" : "8 KiB · ≈ 8 full frames"}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="relative mx-auto mt-16 flex max-w-[1280px] justify-center px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => scrollToSection("how")}
          className="focus-ring group inline-flex flex-col items-center gap-1.5 rounded-full px-4 py-2 text-[10.5px] uppercase tracking-[0.18em] text-white/30 transition hover:text-white/60"
        >
          {t.hero.scrollHint}
          <ChevronDown size={15} className="animate-bounce text-brand-300/60" />
        </button>
      </div>
    </section>
  );
}
