import { useId, type SVGProps } from "react";
import type { CapabilityIcon } from "../content/types";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function BrandMark({ size = 34 }: { size?: number }) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const g = `brand-g-${uid}`;
  const s = `brand-s-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      role="img"
      aria-label="POPOPX Embedded"
    >
      <defs>
        <linearGradient id={g} x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7D7AFF" />
          <stop offset="0.55" stopColor="#5856D6" />
          <stop offset="1" stopColor="#2E2C8F" />
        </linearGradient>
        <linearGradient id={s} x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#D8D6FF" stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="34" height="34" rx="10.5" fill={`url(#${g})`} />
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="10.5"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
      />
      <path
        d="M11.5 23.4V13.9L18 9.6l6.5 4.3v9.5L18 27.7l-6.5-4.3Z"
        stroke={`url(#${s})`}
        strokeWidth="1.35"
      />
      <circle cx="18" cy="17.1" r="3.1" fill="#FFFFFF" fillOpacity="0.94" />
      <circle cx="11.5" cy="23.4" r="1.9" fill="#05060B" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="24.5" cy="23.4" r="1.9" fill="#05060B" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="18" cy="10" r="1.7" fill="#FFFFFF" fillOpacity="0.9" />
    </svg>
  );
}

export const ArrowRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </Icon>
);

export const ArrowUpRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 17 17 7" />
    <path d="M9 7h8v8" />
  </Icon>
);

export const ChevronDown = (p: IconProps) => (
  <Icon {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);

export const ChevronRight = (p: IconProps) => (
  <Icon {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icon>
);

export const ChevronLeft = (p: IconProps) => (
  <Icon {...p}>
    <path d="m15 6-6 6 6 6" />
  </Icon>
);

export const Copy = (p: IconProps) => (
  <Icon {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M15 5.5A1.5 1.5 0 0 0 13.5 4H6a2 2 0 0 0-2 2v7.5A1.5 1.5 0 0 0 5.5 15" />
  </Icon>
);

export const Check = (p: IconProps) => (
  <Icon {...p}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </Icon>
);

export const Close = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);

export const MenuIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 8h16M4 16h16" />
  </Icon>
);

export const Play = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5.6v12.8L18.5 12 8 5.6Z" fill="currentColor" stroke="none" />
  </Icon>
);

export const Pause = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5.5v13M16 5.5v13" strokeWidth={2.6} />
  </Icon>
);

export const Github = ({ size = 20, ...p }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    {...p}
  >
    <path d="M12 1.8a10.2 10.2 0 0 0-3.23 19.88c.51.1.7-.22.7-.49l-.01-1.9c-2.84.62-3.44-1.2-3.44-1.2-.46-1.18-1.13-1.5-1.13-1.5-.93-.63.07-.62.07-.62 1.02.08 1.56 1.05 1.56 1.05.9 1.56 2.38 1.11 2.96.85.09-.66.36-1.11.65-1.37-2.27-.26-4.65-1.13-4.65-5.04 0-1.11.4-2.02 1.05-2.73-.11-.26-.46-1.3.1-2.7 0 0 .86-.27 2.8 1.05a9.7 9.7 0 0 1 5.1 0c1.94-1.32 2.8-1.05 2.8-1.05.56 1.4.21 2.44.1 2.7.65.71 1.05 1.62 1.05 2.73 0 3.92-2.39 4.78-4.67 5.03.37.32.7.94.7 1.9l-.01 2.81c0 .27.18.6.7.49A10.2 10.2 0 0 0 12 1.8Z" />
  </svg>
);

export const Search = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Icon>
);

export const BookOpen = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 6.5C10.6 5.2 8.7 4.5 6.5 4.5H4v14h2.7c2.1 0 4 .7 5.3 2 1.3-1.3 3.2-2 5.3-2H20v-14h-2.5c-2.2 0-4.1.7-5.5 2Z" />
    <path d="M12 6.5v13" />
  </Icon>
);

export const Terminal = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
    <path d="m7 9.5 3 2.5-3 2.5M12.5 15H17" />
  </Icon>
);

export const Shield = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.2 19 6v5.4c0 4.2-2.9 7.7-7 9.4-4.1-1.7-7-5.2-7-9.4V6l7-2.8Z" />
    <path d="m9 12 2.1 2.1L15.2 10" />
  </Icon>
);

export const Fingerprint = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6.3 8.2A7.5 7.5 0 0 1 19.5 12c0 2.1-.2 3.8-.7 5.6" />
    <path d="M4.5 12a7.5 7.5 0 0 1 .9-3.6" />
    <path d="M7.2 12a4.8 4.8 0 0 1 9.6 0c0 2.2-.3 4.2-.9 6" />
    <path d="M9.8 12a2.2 2.2 0 0 1 4.4 0c0 2.6-.4 5-1.2 7.2" />
    <path d="M5.4 17.6c.7-1.6 1-3.4 1-5.4" />
    <path d="M12 14.2v3.9" />
  </Icon>
);

export const Lock = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5" y="10" width="14" height="10" rx="2.6" />
    <path d="M8.2 10V7.6a3.8 3.8 0 0 1 7.6 0V10" />
    <circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" />
  </Icon>
);

export const Key = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8" cy="14.5" r="4.2" />
    <path d="m11.2 11.6 8.3-8.3M17 7l2.2 2.2M14.3 9.7l2.2 2.2" />
  </Icon>
);

export const Network = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="5.5" r="2.2" />
    <circle cx="5.5" cy="18" r="2.2" />
    <circle cx="18.5" cy="18" r="2.2" />
    <path d="M11 7.4 6.6 16M13 7.4l4.4 8.6M7.7 18h8.6" />
  </Icon>
);

export const Queue = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="6" width="17" height="4" rx="1.6" />
    <rect x="3.5" y="12" width="17" height="4" rx="1.6" />
    <path d="M7 18.5h10" strokeDasharray="2 3" />
  </Icon>
);

export const CloudOff = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6.5 18.5h10.6a3.4 3.4 0 0 0 .8-6.7A5.4 5.4 0 0 0 8.4 8.6" />
    <path d="M5.2 5.2 19 19" />
  </Icon>
);

export const Phone = (p: IconProps) => (
  <Icon {...p}>
    <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.8" />
    <path d="M10.5 5.2h3" />
    <circle cx="12" cy="17.6" r="1" fill="currentColor" stroke="none" />
  </Icon>
);

export const Cpu = (p: IconProps) => (
  <Icon {...p}>
    <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
    <path d="M10 3.5v3M14 3.5v3M10 17.5v3M14 17.5v3M3.5 10h3M3.5 14h3M17.5 10h3M17.5 14h3" />
  </Icon>
);

export const Globe = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.2 2.4 3.4 5.3 3.4 8.5S14.2 18.1 12 20.5c-2.2-2.4-3.4-5.3-3.4-8.5S9.8 5.9 12 3.5Z" />
  </Icon>
);

export const Info = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5.5" />
    <circle cx="12" cy="8" r="0.9" fill="currentColor" stroke="none" />
  </Icon>
);

export const AlertTriangle = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4.2 21 19.5H3L12 4.2Z" />
    <path d="M12 9.5v4.4" />
    <circle cx="12" cy="16.8" r="0.9" fill="currentColor" stroke="none" />
  </Icon>
);

export const CheckCircle = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8.4 12.2 2.4 2.4 4.8-5" />
  </Icon>
);

export const Sparkles = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.5 13.6 9l5.5 1.6-5.5 1.6L12 17.7l-1.6-5.5L4.9 10.6 10.4 9 12 3.5Z" />
    <path d="M18.5 15.5 19.2 18l2.5.7-2.5.7-.7 2.5-.7-2.5-2.5-.7 2.5-.7.7-2.5Z" />
  </Icon>
);

export const Reset = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
    <path d="M4.5 4.8v4.4h4.4" />
  </Icon>
);

export const Clock = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Icon>
);

export const FileCode = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 3.5h7.5L19 9v11.5H6V3.5Z" />
    <path d="M13.5 3.5V9H19" />
    <path d="m9.7 13.2-1.8 1.8 1.8 1.8M14.3 13.2l1.8 1.8-1.8 1.8" />
  </Icon>
);

export const Download = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.5v11" />
    <path d="m7.8 10.5 4.2 4.2 4.2-4.2" />
    <path d="M4.5 16.8v2.2a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-2.2" />
  </Icon>
);

export const Zap = (p: IconProps) => (
  <Icon {...p}>
    <path d="M13.2 2.8 5.5 13.4h5.2l-.9 7.8 7.7-10.6h-5.2l.9-7.8Z" />
  </Icon>
);

export const Package = (p: IconProps) => (
  <Icon {...p}>
    <path d="m12 3.3 8 4.4v8.6l-8 4.4-8-4.4V7.7l8-4.4Z" />
    <path d="m4.3 7.9 7.7 4.3 7.7-4.3M12 12.2v8.4" />
  </Icon>
);

export const LayersIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m12 3.5 8.5 4.6-8.5 4.6-8.5-4.6 8.5-4.6Z" />
    <path d="m3.5 12.3 8.5 4.6 8.5-4.6" />
    <path d="m3.5 16.4 8.5 4.6 8.5-4.6" />
  </Icon>
);

export const ExternalLink = (p: IconProps) => <ArrowUpRight {...p} />;

export function CapabilityGlyph({
  icon,
  size = 22,
}: {
  icon: CapabilityIcon;
  size?: number;
}) {
  switch (icon) {
    case "fingerprint":
      return <Fingerprint size={size} />;
    case "lock":
      return <Lock size={size} />;
    case "key":
      return <Key size={size} />;
    case "network":
      return <Network size={size} />;
    case "queue":
      return <Queue size={size} />;
    case "cloud-off":
      return <CloudOff size={size} />;
  }
}
