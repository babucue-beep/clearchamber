"use client";

import * as React from "react";

export type StampVariant =
  | "filed"
  | "citizen"
  | "draft"
  | "verified"
  | "flagged"
  | "confirmed";

interface RubberStampProps {
  variant: StampVariant;
  topLabel?: string;
  mainLabel: string;
  subLabel?: string;
  rotation?: number;
  className?: string;
}

const STAMP_COLORS: Record<StampVariant, { ink: string; border: string; bg: string }> = {
  filed: {
    ink: "#1E3A8A",
    border: "rgba(30, 58, 138, 0.72)",
    bg: "rgba(30, 58, 138, 0.04)",
  },
  citizen: {
    ink: "#0F5156",
    border: "rgba(15, 81, 86, 0.72)",
    bg: "rgba(15, 81, 86, 0.05)",
  },
  draft: {
    ink: "#FDA4AF",
    border: "rgba(153, 27, 27, 0.75)",
    bg: "rgba(153, 27, 27, 0.04)",
  },
  verified: {
    ink: "#166534",
    border: "rgba(22, 101, 52, 0.72)",
    bg: "rgba(22, 101, 52, 0.045)",
  },
  flagged: {
    ink: "#92400E",
    border: "rgba(146, 64, 14, 0.75)",
    bg: "rgba(146, 64, 14, 0.05)",
  },
  confirmed: {
    ink: "#E5BE73",
    border: "rgba(15, 23, 42, 0.72)",
    bg: "rgba(15, 23, 42, 0.04)",
  },
};

export function RubberStamp({
  variant,
  topLabel,
  mainLabel,
  subLabel,
  rotation = -4,
  className = "",
}: RubberStampProps) {
  const palette = STAMP_COLORS[variant];

  return (
    <div
      className={`rubber-stamp inline-flex select-none flex-col items-center justify-center rounded-[4px] px-2.5 py-1.5 text-center font-mono uppercase leading-none ${className}`}
      style={{
        color: palette.ink,
        border: `2px solid ${palette.border}`,
        outline: `1px solid ${palette.border}`,
        outlineOffset: "-4px",
        backgroundColor: palette.bg,
        transform: `rotate(${rotation}deg)`,
        opacity: 0.88,
      }}
      aria-label={`${topLabel ? `${topLabel} ` : ""}${mainLabel}${subLabel ? ` ${subLabel}` : ""}`}
    >
      {topLabel ? (
        <span className="text-[7.5px] font-semibold tracking-[0.22em] opacity-85">
          {topLabel}
        </span>
      ) : null}
      <span className="my-0.5 text-[10.5px] font-bold tracking-[0.14em] whitespace-nowrap">
        {mainLabel}
      </span>
      {subLabel ? (
        <span className="border-t border-current/35 pt-0.5 text-[7.5px] font-medium tracking-[0.14em] opacity-90 whitespace-nowrap">
          {subLabel}
        </span>
      ) : null}
    </div>
  );
}

export function formatRegistryTimestampNow(): string {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })
    .format(now)
    .toUpperCase();
  const timePart = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(now);
  return `${datePart} · ${timePart} IST`;
}

/**
 * Formats the live current timestamp in authentic IST court-registry format.
 * Example: "28 DEC 2026 · 10:15 IST"
 */
export function useRegistryTimestamp(): [string, () => void] {
  const [stamp, setStamp] = React.useState<string>("—");

  const refresh = React.useCallback(() => {
    setStamp(formatRegistryTimestampNow());
  }, []);

  React.useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  return [stamp, refresh];
}
