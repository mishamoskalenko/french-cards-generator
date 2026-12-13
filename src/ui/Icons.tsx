import type { SVGProps } from "react";

export interface IconProps {
  size?: number;
  className?: string;
}

function baseProps(size: number, className?: string): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    focusable: false,
    className,
  };
}

export function BrandMarkIcon({ size = 26, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect
        x="3.25"
        y="6.25"
        width="17.5"
        height="13.5"
        rx="3"
        transform="rotate(-7 3.25 6.25)"
        fill="var(--cobalt-soft, #EBF0FF)"
        stroke="var(--cobalt, #1E40AF)"
        strokeWidth="1.4"
      />
      <rect
        x="7"
        y="8"
        width="18"
        height="14.5"
        rx="3"
        fill="var(--surface-paper, #FFFFFF)"
        stroke="var(--ink-primary, #121E36)"
        strokeWidth="1.5"
      />
      <path
        d="M7.75 11.25H24.25"
        stroke="var(--cobalt, #1E40AF)"
        strokeWidth="2.4"
        strokeLinecap="butt"
      />
      <path
        d="M11 15.5H20.5"
        stroke="var(--ink-primary, #121E36)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M11 18.75H16.75"
        stroke="var(--border-strong, #C3CDE0)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GlobeIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M2.75 12h18.5" />
      <path d="M12 2.75a14 14 0 0 1 3.75 9.25A14 14 0 0 1 12 21.25a14 14 0 0 1-3.75-9.25A14 14 0 0 1 12 2.75Z" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </svg>
  );
}

export function VolumeIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M11 5.5 6.5 9H3.5v6h3L11 18.5V5.5Z" />
      <path d="M15.25 8.75a4.75 4.75 0 0 1 0 6.5" />
      <path d="M18.25 6.25a8.25 8.25 0 0 1 0 11.5" />
    </svg>
  );
}

export function CheckIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)} strokeWidth={2.1}>
      <path d="M5 12.5 9.75 17.25 19.25 7.5" />
    </svg>
  );
}

export function FlipIcon({ size = 16, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M17 3.75 20.25 7 17 10.25" />
      <path d="M4.5 11V9.5A2.5 2.5 0 0 1 7 7h13.25" />
      <path d="M7 20.25 3.75 17 7 13.75" />
      <path d="M19.5 13v1.5A2.5 2.5 0 0 1 17 17H3.75" />
    </svg>
  );
}

export function BookOpenIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M2.75 5.5A2.25 2.25 0 0 1 5 3.25h4.25A2.75 2.75 0 0 1 12 6v14.25a2 2 0 0 0-2-2H5a2.25 2.25 0 0 1-2.25-2.25V5.5Z" />
      <path d="M21.25 5.5A2.25 2.25 0 0 0 19 3.25h-4.25A2.75 2.75 0 0 0 12 6v14.25a2 2 0 0 1 2-2h5a2.25 2.25 0 0 0 2.25-2.25V5.5Z" />
    </svg>
  );
}

export function RotateCcwIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M3.75 11.75a8.25 8.25 0 1 0 2.4-5.85L3.75 8.25" />
      <path d="M3.75 3.75v4.5h4.5" />
    </svg>
  );
}

export function AlertCircleIcon({ size = 20, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M12 7.75v4.75" />
      <path d="M12 16.25h.01" strokeWidth={2.2} />
    </svg>
  );
}

export function XIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...baseProps(size, className)}>
      <path d="M17.5 6.5 6.5 17.5" />
      <path d="m6.5 6.5 11 11" />
    </svg>
  );
}
