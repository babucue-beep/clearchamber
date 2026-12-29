import * as React from "react";

export function ClearChamberCrest({
  className = "h-12 w-12",
  sparkle = false,
}: {
  className?: string;
  sparkle?: boolean;
}) {
  return (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      <span className="relative h-full w-full overflow-hidden rounded-xl">
        <img
          src="/clearchamber-logo.png?v=3"
          alt="Clear Chamber"
          className="h-full w-full shrink-0 object-contain"
        />
        {sparkle ? (
          <span
            className="cc-rim-sheen pointer-events-none absolute inset-0"
            aria-hidden="true"
          />
        ) : null}
      </span>

      {sparkle ? (
        <>
          <svg
            viewBox="0 0 24 24"
            className="cc-star-twinkle pointer-events-none absolute -right-1.5 -top-1.5 h-3.5 w-3.5 text-[#F5D061] drop-shadow-[0_0_4px_rgba(245,208,97,0.85)]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            className="cc-star-twinkle-delay-1 pointer-events-none absolute -left-1 -top-1 h-2.5 w-2.5 text-[#B48A3E] drop-shadow-[0_0_3px_rgba(180,138,62,0.8)]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
          </svg>
        </>
      ) : null}
    </span>
  );
}

export function ClearChamberLogo({
  size = "md",
  subtitle = "LEGAL NOTICE PREP",
  sparkle = false,
  inverted = true,
}: {
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  sparkle?: boolean;
  inverted?: boolean;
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
      <ClearChamberCrest className={crestClass} sparkle={sparkle} />
      <span className="flex min-w-0 flex-col">
        <span
          className={`truncate font-serif font-bold tracking-[0.01em] ${
            inverted ? "text-[#F8F4F0]" : "text-[#0F172A]"
          } ${titleClass}`}
        >
          ClearChamber
        </span>
        <span
          className={`mt-1 truncate font-mono text-[8.5px] font-medium uppercase tracking-[0.16em] sm:text-[9.5px] sm:tracking-[0.22em] ${
            inverted ? "text-[#E5BE73]" : "text-[#64748B]"
          }`}
        >
          {subtitle}
        </span>
      </span>
    </span>
  );
}
