import { useSite } from "../i18n";
import { ArrowUpRight, BrandMark } from "./Icons";

export function Footer() {
  const { t } = useSite();
  const f = t.footer;

  return (
    <footer className="relative mt-8 border-t border-white/[0.07]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-brand-500/[0.045] to-transparent"
      />
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr_1fr_1fr]">
          <div>
            <a href="#top" className="focus-ring inline-flex items-center gap-2.5 rounded-lg">
              <BrandMark size={28} />
              <span className="leading-none">
                <span className="block text-[15px] font-semibold tracking-tight text-white">
                  {t.nav.brand}
                </span>
                <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.18em] text-white/38">
                  {t.nav.suffix}
                </span>
              </span>
              <span className="sr-only">{t.common.backToTop}</span>
            </a>
            <p className="mt-4 max-w-xs text-[11.5px] leading-relaxed text-white/38">{f.tagline}</p>
            <div className="mt-5 inline-flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
              <span className="relative mt-1 flex h-2 w-2 shrink-0">
                <span className="absolute inset-0 rounded-full bg-signal-400/60 blur-[3px]" />
                <span className="relative h-2 w-2 rounded-full bg-signal-400" />
              </span>
              <span>
                <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white/30">
                  {f.statusLabel}
                </span>
                <span className="mt-0.5 block text-[11px] text-white/65">{f.statusValue}</span>
                <span className="mt-0.5 block font-mono text-[9px] text-white/28">{f.statusNote}</span>
              </span>
            </div>
          </div>

          {f.columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h4 className="mono-label">{column.title}</h4>
              <ul className="mt-3.5 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer noopener" : undefined}
                      className="group inline-flex items-center gap-1 text-[11.5px] text-white/42 transition hover:text-white/85"
                    >
                      {link.label}
                      {link.external ? (
                        <ArrowUpRight
                          size={11}
                          className="text-white/20 transition group-hover:text-brand-300"
                        />
                      ) : null}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-300/60">{f.motto}</p>
            <p className="text-[10px] leading-relaxed text-white/30">
              {f.copyright} · {f.license}
            </p>
            <p className="text-[10px] leading-relaxed text-white/24">{f.builtWith}</p>
          </div>
          <a
            href="#top"
            className="focus-ring inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-[9.5px] text-white/40 transition hover:border-white/20 hover:text-white/75 sm:self-auto"
          >
            {t.common.backToTop}
            <span aria-hidden="true" className="text-brand-300/70">
              ↑
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
