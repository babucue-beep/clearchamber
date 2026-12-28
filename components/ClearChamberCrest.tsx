import * as React from "react";

export function ClearChamberCrest({
  className = "h-12 w-12",
}: {
  className?: string;
}) {
  return (
    <img
      src="/clearchamber-logo.png?v=3"
      alt="Clear Chamber"
      className={`shrink-0 rounded-xl object-contain ${className}`}
    />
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
    size === "md"
      ? "h-12 w-12 sm:h-14 sm:w-14"
      : "h-16 w-16";
  const titleClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
        ? "text-2xl"
        : "text-[20px] sm:text-[22px]";

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 leading-none sm:gap-3">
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
