import * as React from "react";

export function ClearChamberCrest({
  className = "h-10 w-10",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Deep Navy Badge */}
      <rect x="1.5" y="1.5" width="61" height="61" rx="11" fill="#0F172A" />
      {/* Double Brass/Gold Hairline Border */}
      <rect
        x="5.5"
        y="5.5"
        width="53"
        height="53"
        rx="8"
        stroke="#B48A3E"
        strokeWidth="1.5"
      />
      <rect
        x="8.5"
        y="8.5"
        width="47"
        height="47"
        rx="5.5"
        stroke="#B48A3E"
        strokeOpacity="0.45"
        strokeWidth="0.75"
      />
      {/* Minimal Architectural Pillar & Balanced Scale */}
      <circle cx="32" cy="14.5" r="1.4" fill="#B48A3E" />
      <line
        x1="32"
        y1="15.5"
        x2="32"
        y2="25.5"
        stroke="#B48A3E"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <line
        x1="20"
        y1="18.2"
        x2="44"
        y2="18.2"
        stroke="#B48A3E"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M20 18.2L17.4 23.2H22.6L20 18.2Z"
        stroke="#B48A3E"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M44 18.2L41.4 23.2H46.6L44 18.2Z"
        stroke="#B48A3E"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Subtle Divider Rule */}
      <line
        x1="16"
        y1="27.5"
        x2="48"
        y2="27.5"
        stroke="#B48A3E"
        strokeOpacity="0.35"
        strokeWidth="0.75"
      />
      {/* Interlocking CC Monogram */}
      <path
        d="M30.5 34.4C29.1 33.1 27.3 32.4 25.3 32.4C20.9 32.4 17.8 35.6 17.8 40.2C17.8 44.8 20.9 48 25.3 48C27.4 48 29.3 47.2 30.7 45.8"
        stroke="#FFFEF9"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path
        d="M44.6 34.4C43.2 33.1 41.4 32.4 39.4 32.4C35 32.4 31.9 35.6 31.9 40.2C31.9 44.8 35 48 39.4 48C41.5 48 43.4 47.2 44.8 45.8"
        stroke="#DFC17E"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ClearChamberLogo({
  size = "md",
  subtitle = "LEGAL NOTICE PREP",
}: {
  size?: "sm" | "md" | "lg";
  subtitle?: string;
}) {
  const crestClass =
    size === "sm"
      ? "h-8 w-8 shrink-0"
      : size === "lg"
        ? "h-12 w-12 shrink-0"
        : "h-10 w-10 shrink-0";
  const titleClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
        ? "text-2xl"
        : "text-[21px]";

  return (
    <span className="inline-flex min-w-0 items-center gap-2 leading-none sm:gap-3">
      <ClearChamberCrest className={crestClass} />
      <span className="flex min-w-0 flex-col">
        <span
          className={`truncate font-serif font-bold tracking-[0.01em] text-[#0F172A] ${titleClass}`}
        >
          ClearChamber
        </span>
        <span className="mt-1 truncate font-mono text-[8.5px] font-medium uppercase tracking-[0.16em] text-[#64748B] sm:text-[9.5px] sm:tracking-[0.22em]">
          {subtitle}
        </span>
      </span>
    </span>
  );
}
