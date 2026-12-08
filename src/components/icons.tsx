import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
};

export function ArrowRight(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="M4 12h16M13 5l7 7-7 7" />
    </svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function Bag(props: IconProps) {
  return (
    <svg {...base} width="20" height="20" {...props}>
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export function Plus(props: IconProps) {
  return (
    <svg {...base} width="16" height="16" {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function Minus(props: IconProps) {
  return (
    <svg {...base} width="16" height="16" {...props}>
      <path d="M5 12h14" />
    </svg>
  );
}

export function X(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export function MapPin(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  );
}

export function Clock(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

export function Mail(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function Phone(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="M6.5 3.5h3l1.5 4-2 1.5a13 13 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />
    </svg>
  );
}

export function Star(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
      aria-hidden
      {...props}
    >
      <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z" />
    </svg>
  );
}

export function Instagram(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.4 6.6h.01" />
    </svg>
  );
}

export function Facebook(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden {...props}>
      <path d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.3 1.4-1.3h1.5V5.6c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v1.9H8.4V14h2.1v7h3Z" />
    </svg>
  );
}

export function ChevronDown(props: IconProps) {
  return (
    <svg {...base} width="16" height="16" {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ChevronLeft(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="m15 5-7 7 7 7" />
    </svg>
  );
}

export function ChevronRight(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

export function Search(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

export function Trash(props: IconProps) {
  return (
    <svg {...base} width="16" height="16" {...props}>
      <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base} width="22" height="22" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function Utensils(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="M6 3v7a2 2 0 0 0 4 0V3M8 10v11M17 3c-2 1.5-2 4-2 6h2v12M17 3v18" />
    </svg>
  );
}

export function Leaf(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="M20 4C10 4 4 8 4 14a6 6 0 0 0 6 6c6 0 10-6 10-16Z" />
      <path d="M4 20c3-5 7-9 12-12" />
    </svg>
  );
}

export function Flame(props: IconProps) {
  return (
    <svg {...base} width="18" height="18" {...props}>
      <path d="M12 22c4 0 7-3 7-7 0-5-4-8-5-12-2 3-2 5-4 7-1-2-1-3 0-5-4 3-5 7-5 10 0 4 3 7 7 7Z" />
      <path d="M9.5 16.5c0 2 1.2 3.5 2.5 3.5s2.5-1.5 2.5-3.5-1.3-3-2.5-5c-1.2 2-2.5 3-2.5 5Z" />
    </svg>
  );
}
