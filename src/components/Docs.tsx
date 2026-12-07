import { useEffect, useMemo, useRef, useState } from "react";
import { SearchField, Select } from "glisse";
import { useSite } from "../i18n";
import type { DocBlock, DocChapter } from "../content/types";
import { CodeBlock } from "./Code";
import { AlertTriangle, ChevronLeft, ArrowRight, BookOpen, CheckCircle, Clock, Info } from "./Icons";
import { Reveal, RichText, SectionHeading } from "./ui";

function chapterFromHash(chapters: DocChapter[]): string | null {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash.startsWith("docs/")) return null;
  const id = hash.slice("docs/".length);
  return chapters.some((chapter) => chapter.id === id) ? id : null;
}

function calloutTone(tone: "info" | "warn" | "success") {
  if (tone === "warn") {
    return {
      wrap: "border-amber-soft/25 bg-amber-soft/[0.05]",
      icon: "text-amber-soft",
      title: "text-amber-soft",
      Icon: AlertTriangle,
    };
  }
  if (tone === "success") {
    return {
      wrap: "border-signal-500/25 bg-signal-500/[0.05]",
      icon: "text-signal-300",
      title: "text-signal-300",
      Icon: CheckCircle,
    };
  }
  return {
    wrap: "border-brand-400/25 bg-brand-500/[0.07]",
    icon: "text-brand-300",
    title: "text-brand-200",
    Icon: Info,
  };
}

function DocBody({ chapter }: { chapter: DocChapter }) {
  return (
    <div className="space-y-4">
      {chapter.blocks.map((block, index) => {
        const key = `${chapter.id}-${index}`;
        switch (block.type) {
          case "p":
            return (
              <p key={key} className="text-[13px] leading-[1.85] text-white/52">
                <RichText text={block.text} />
              </p>
            );
          case "h2":
            return (
              <h2
                key={key}
                id={`docs-${chapter.id}-${index}`}
                className="!mt-9 scroll-mt-28 border-t border-white/[0.06] pt-7 text-[19px] font-semibold tracking-tight text-white/90 first:!mt-0 first:border-t-0 first:pt-0"
              >
                <RichText text={block.text} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={key} className="!mt-6 text-[14.5px] font-semibold tracking-tight text-white/82">
                <RichText text={block.text} />
              </h3>
            );
          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={key}
                className={`space-y-1.5 pl-5 text-[12.5px] leading-relaxed text-white/50 ${
                  block.ordered ? "list-decimal marker:text-brand-300/70" : "list-disc marker:text-brand-300/60"
                }`}
              >
                {block.items.map((item) => (
                  <li key={item}>
                    <RichText text={item} />
                  </li>
                ))}
              </ListTag>
            );
          }
          case "code":
            return (
              <CodeBlock
                key={key}
                code={block.code}
                lang={block.lang}
                title={block.title}
                maxHeight="28rem"
              />
            );
          case "table":
            return (
              <div key={key} className="scroll-fade overflow-x-auto rounded-2xl border border-white/[0.07]">
                <table className="w-full min-w-[560px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-white/[0.025]">
                      {block.head.map((cell) => (
                        <th
                          key={cell}
                          scope="col"
                          className="px-3.5 py-2.5 font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-white/35"
                        >
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr
                        key={`${key}-${rowIndex}`}
                        className="border-b border-white/[0.045] last:border-b-0"
                      >
                        {row.map((cell, cellIndex) => (
                          <td
                            key={`${rowIndex}-${cellIndex}`}
                            className="px-3.5 py-2.5 align-top text-[11.5px] leading-relaxed text-white/50"
                          >
                            <RichText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "callout": {
            const tone = calloutTone(block.tone);
            return (
              <div key={key} className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${tone.wrap}`}>
                <tone.Icon size={16} className={`mt-0.5 shrink-0 ${tone.icon}`} />
                <div>
                  <div className={`text-[12px] font-semibold ${tone.title}`}>{block.title}</div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-white/48">
                    <RichText text={block.text} />
                  </p>
                </div>
              </div>
            );
          }
          case "rule":
            return <hr key={key} className="border-white/[0.07]" />;
          default:
            return null;
        }
      })}
    </div>
  );
}

export function Docs() {
  const { t } = useSite();
  const d = t.docs;
  const chapters = useMemo(
    () => [...d.chapters].sort((a, b) => a.number.localeCompare(b.number)),
    [d.chapters],
  );
  const [activeId, setActiveId] = useState(() => chapterFromHash(chapters) ?? chapters[0].id);
  const [query, setQuery] = useState("");
  const readerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const id = chapterFromHash(chapters);
      if (id) setActiveId(id);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [chapters]);

  const index = Math.max(
    0,
    chapters.findIndex((chapter) => chapter.id === activeId),
  );
  const chapter = chapters[index];
  const prev = chapters[index - 1];
  const next = chapters[index + 1];

  const toc = useMemo(
    () =>
      chapter.blocks
        .map((block, blockIndex) => ({ block, blockIndex }))
        .filter((entry): entry is { block: DocBlock & { type: "h2" }; blockIndex: number } => entry.block.type === "h2"),
    [chapter],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter((item) =>
      `${item.title} ${item.subtitle} ${JSON.stringify(item.blocks)}`.toLowerCase().includes(q),
    );
  }, [chapters, query]);

  const selectChapter = (id: string) => {
    setActiveId(id);
    window.history.replaceState(null, "", `#docs/${id}`);
    readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const chapterButton = (item: DocChapter) => {
    const isActive = item.id === chapter.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => selectChapter(item.id)}
        aria-pressed={isActive}
        className={`focus-ring w-full rounded-xl border px-3 py-2.5 text-left transition ${
          isActive
            ? "border-brand-400/35 bg-brand-500/[0.1]"
            : "border-transparent hover:border-white/[0.08] hover:bg-white/[0.03]"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <span
            className={`font-mono text-[9px] ${isActive ? "text-brand-300" : "text-white/25"}`}
          >
            {item.number}
          </span>
          <span
            className={`text-[12.5px] font-medium leading-snug ${
              isActive ? "text-brand-100" : "text-white/62"
            }`}
          >
            {item.title}
          </span>
        </span>
        <span className="mt-1 flex items-center gap-2 pl-[26px]">
          <span className="truncate text-[10px] text-white/30">{item.subtitle}</span>
        </span>
      </button>
    );
  };

  return (
    <section id="docs" className="relative py-24 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow={d.eyebrow} title={d.title} lead={d.lead} />
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-[286px_minmax(0,1fr)]">
          <aside className="min-w-0">
            <div className="space-y-3 lg:sticky lg:top-[88px]">
              <div className="lg:hidden">
                <label className="mono-label mb-2 block">{d.mobileSelect}</label>
                <Select
                  value={chapter.id}
                  onValueChange={selectChapter}
                  aria-label={d.mobileSelect}
                  items={chapters.map((item) => ({
                    value: item.id,
                    label: `${item.number} · ${item.title}`,
                  }))}
                />
              </div>

              <div className="hidden rounded-2xl border border-white/[0.07] bg-white/[0.018] p-3 lg:block">
                <div className="px-1 pb-2">
                  <SearchField
                    value={query}
                    onValueChange={setQuery}
                    placeholder={d.searchPlaceholder}
                    aria-label={d.searchPlaceholder}
                  />
                </div>
                <div className="mono-label px-1 pb-1.5 pt-1">{d.chaptersLabel}</div>
                <nav aria-label={d.sidebarLabel} className="space-y-2.5">
                  {d.groups.map((group) => {
                    const items = filtered.filter((item) => item.group === group.id);
                    if (items.length === 0) return null;
                    return (
                      <div key={group.id}>
                        <div className="px-1 pb-1 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/25">
                          {group.label}
                        </div>
                        <div className="space-y-0.5">{items.map(chapterButton)}</div>
                      </div>
                    );
                  })}
                </nav>
                {filtered.length === 0 ? (
                  <p className="px-2 py-3 text-[11px] text-white/32">{d.noResults}</p>
                ) : null}

                <div className="mt-3 border-t border-white/[0.06] px-1 pt-3">
                  <div className="mono-label pb-2">{d.onThisPage}</div>
                  {toc.length > 0 ? (
                    <ul className="space-y-1">
                      {toc.map(({ block, blockIndex }) => (
                        <li key={`${chapter.id}-toc-${blockIndex}`}>
                          <button
                            type="button"
                            onClick={() =>
                              document
                                .getElementById(`docs-${chapter.id}-${blockIndex}`)
                                ?.scrollIntoView({ behavior: "smooth", block: "start" })
                            }
                            className="focus-ring w-full rounded-md px-2 py-1 text-left text-[11px] leading-snug text-white/38 transition hover:bg-white/[0.035] hover:text-white/70"
                          >
                            {(block as DocBlock & { type: "h2" }).text.replace(/\*\*|`/g, "")}
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-2 pb-1 text-[10.5px] text-white/28">{d.tocEmpty}</p>
                  )}
                </div>
              </div>

              <div className="hidden items-center gap-2 px-1 lg:flex">
                <BookOpen size={12} className="text-white/25" />
                <span className="text-[10px] leading-relaxed text-white/28">{d.note}</span>
              </div>
            </div>
          </aside>

          <Reveal delay={80} className="min-w-0">
            <div
              ref={readerRef}
              id="docs-reader"
              className="glass-panel scroll-mt-24 overflow-hidden rounded-3xl"
            >
              <div className="border-b border-white/[0.07] px-5 py-6 sm:px-8 sm:py-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-brand-400/25 bg-brand-500/[0.1] px-2.5 py-1 font-mono text-[9.5px] text-brand-200">
                    {d.chapterLabel} {chapter.number}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] text-white/42">
                    {d.groupLabels[chapter.group]}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] text-white/42">
                    {d.updatedLabel} · {chapter.updated}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] text-white/42">
                    <Clock size={10} />
                    {chapter.readTime} {d.readTimeLabel}
                  </span>
                </div>
                <h3 className="mt-4 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-white sm:text-[30px]">
                  {chapter.title}
                </h3>
                <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-white/45">
                  {chapter.subtitle}
                </p>
              </div>

              <div className="px-5 py-6 sm:px-8 sm:py-7">
                <DocBody chapter={chapter} />
              </div>

              <div className="flex flex-col gap-3 border-t border-white/[0.07] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div className="grid flex-1 grid-cols-2 gap-2">
                  {prev ? (
                    <button
                      type="button"
                      onClick={() => selectChapter(prev.id)}
                      className="focus-ring group flex min-w-0 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-left transition hover:border-white/15 hover:bg-white/[0.04]"
                    >
                      <ChevronLeft size={14} className="shrink-0 text-white/30 group-hover:text-brand-300" />
                      <span className="min-w-0">
                        <span className="block font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/28">
                          {d.prev}
                        </span>
                        <span className="block truncate text-[11.5px] text-white/60">{prev.title}</span>
                      </span>
                    </button>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <button
                      type="button"
                      onClick={() => selectChapter(next.id)}
                      className="focus-ring group flex min-w-0 items-center justify-end gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-right transition hover:border-white/15 hover:bg-white/[0.04]"
                    >
                      <span className="min-w-0">
                        <span className="block font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/28">
                          {d.next}
                        </span>
                        <span className="block truncate text-[11.5px] text-white/60">{next.title}</span>
                      </span>
                      <ArrowRight size={14} className="shrink-0 text-white/30 group-hover:text-brand-300" />
                    </button>
                  ) : (
                    <span />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="focus-ring shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[9.5px] text-white/40 transition hover:border-white/20 hover:text-white/70"
                >
                  {d.backToTop}
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
