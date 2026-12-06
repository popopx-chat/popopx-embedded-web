import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSite } from "../i18n";
import type { CodeLang } from "../content/types";
import { Check, Copy } from "./Icons";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      area.remove();
    }
  }
}

export function CopyButton({
  text,
  label,
  className = "",
  compact = false,
}: {
  text: string;
  label?: string;
  className?: string;
  compact?: boolean;
}) {
  const { t } = useSite();
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    const ok = await writeClipboard(text);
    setState(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  };

  const caption =
    state === "copied" ? t.common.copied : state === "failed" ? t.common.copyFailed : label ?? t.common.copy;

  return (
    <button
      type="button"
      onClick={onCopy}
      className={`focus-ring inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 font-mono text-[11px] tracking-wide text-white/65 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white ${
        compact ? "px-2 py-1" : ""
      } ${className}`}
      aria-live="polite"
    >
      {state === "copied" ? (
        <Check size={13} className="text-signal-400" />
      ) : (
        <Copy size={13} />
      )}
      <span>{caption}</span>
    </button>
  );
}

const KEYWORDS: Record<string, Set<string>> = {
  c: new Set(
    "auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false".split(
      " ",
    ),
  ),
  rust: new Set(
    "as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while".split(
      " ",
    ),
  ),
  yaml: new Set(["true", "false", "null"]),
  json: new Set(["true", "false", "null"]),
  bash: new Set(
    "if then else elif fi for in do done while function export local return set echo".split(" "),
  ),
  toml: new Set(["true", "false"]),
  cmake: new Set(),
  ini: new Set(),
  text: new Set(),
};

function tokenize(line: string, lang: CodeLang): ReactNode[] {
  const hashComments = ["yaml", "bash", "toml", "ini", "cmake"].includes(lang);
  const slashComments = lang === "c" || lang === "rust";
  const comment = slashComments ? "\\/\\/[^\\n]*" : hashComments ? "#[^\\n]*" : "(?!)";
  const re = new RegExp(
    `("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')|(${comment})|(\\b0x[\\da-fA-F]+\\b|\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_$][\\w$]*)|([ \\t]+)|([^\\s])`,
    "g",
  );
  const out: ReactNode[] = [];
  const keywords = KEYWORDS[lang] ?? KEYWORDS.text;
  let key = 0;
  for (const m of line.matchAll(re)) {
    const [text, str, com, num, word, space, punct] = m;
    if (str) {
      out.push(
        <span key={key++} className="text-[#8ee6bd]">
          {text}
        </span>,
      );
    } else if (com) {
      out.push(
        <span key={key++} className="text-white/[0.32] italic">
          {text}
        </span>,
      );
    } else if (num) {
      out.push(
        <span key={key++} className="text-[#f3c37c]">
          {text}
        </span>,
      );
    } else if (word) {
      const after = line.slice((m.index ?? 0) + word.length).match(/^[ \t]*(.)/);
      const isCall = after?.[1] === "(";
      const cls = keywords.has(word)
        ? "text-[#a9a7ff]"
        : isCall
          ? "text-[#d3d1ff]"
          : /^[A-Z][A-Z0-9_]{2,}$/.test(word) && (lang === "c" || lang === "rust")
            ? "text-[#f0a6cf]"
            : undefined;
      out.push(
        cls ? (
          <span key={key++} className={cls}>
            {text}
          </span>
        ) : (
          <span key={key++}>{text}</span>
        ),
      );
    } else if (space) {
      out.push(space);
    } else if (punct) {
      out.push(
        <span key={key++} className="text-white/45">
          {punct}
        </span>,
      );
    }
  }
  return out;
}

function highlight(code: string, lang: CodeLang): ReactNode[] {
  const nodes: ReactNode[] = [];
  const lines = code.split("\n");
  let key = 0;
  lines.forEach((line, index) => {
    const preproc = lang === "c" ? line.match(/^(\s*#\s*[A-Za-z_]+)(.*)$/) : null;
    nodes.push(
      <span key={`l${key++}`}>
        {preproc ? (
          <>
            <span className="text-[#f0a6cf]">{preproc[1]}</span>
            {tokenize(preproc[2], lang)}
          </>
        ) : (
          tokenize(line, lang)
        )}
        {index < lines.length - 1 ? "\n" : ""}
      </span>,
    );
  });
  return nodes;
}

export function CodeBlock({
  code,
  lang,
  title,
  className = "",
  maxHeight = "34rem",
  showCopy = true,
}: {
  code: string;
  lang: CodeLang;
  title?: string;
  className?: string;
  maxHeight?: string;
  showCopy?: boolean;
}) {
  const { t } = useSite();
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#06070d]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_60px_-40px_rgba(0,0,0,0.9)] ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.025] px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
        </div>
        <span className="min-w-0 truncate font-mono text-[11px] tracking-wide text-white/55">
          {title ?? lang.toUpperCase()}
        </span>
        <span className="ml-auto rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
          {lang}
        </span>
        {showCopy ? <CopyButton text={code} label={t.common.copy} compact /> : null}
      </div>
      <div className="code-scroll overflow-auto" style={{ maxHeight }}>
        <pre className="m-0 p-4 font-mono text-[12.5px] leading-[1.68] text-[#d7d9e8]">
          <code>{highlight(code, lang)}</code>
        </pre>
      </div>
    </div>
  );
}
