import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-in" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`)/g;

export function RichText({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(INLINE);
  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={index} className="font-semibold text-white/95">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={index}
              className="rounded-md border border-white/[0.09] bg-white/[0.055] px-1.5 py-[0.1em] font-mono text-[0.86em] text-brand-200"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  action,
  className = "",
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div
      className={`flex flex-col gap-6 ${
        centered ? "items-center text-center" : "lg:flex-row lg:items-end lg:justify-between"
      } ${className}`}
    >
      <div className={`max-w-3xl ${centered ? "mx-auto" : ""}`}>
        <div className={`eyebrow ${centered ? "justify-center" : ""}`}>
          <span className="inline-block h-px w-8 bg-gradient-to-r from-brand-400/80 to-transparent" />
          {eyebrow}
        </div>
        <h2 className="mt-4 text-balance text-[clamp(1.85rem,3.4vw,2.9rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#f5f5ff]">
          {title}
        </h2>
        {lead ? (
          <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed text-mist-300 lg:text-base">
            {lead}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function GlassCard({
  children,
  className = "",
  deep = false,
}: {
  children: ReactNode;
  className?: string;
  deep?: boolean;
}) {
  return (
    <div
      className={`${deep ? "glass-panel-deep" : "glass-panel"} card-sheen rounded-3xl ${className}`}
    >
      {children}
    </div>
  );
}
