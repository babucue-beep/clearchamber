"use client";

import * as React from "react";
import { Capacitor } from "@capacitor/core";

const SPLASH_KEY = "clearchamber-splash-seen";
const DURATION_MS = 5000;

export function isNativeAndroidApp(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (Capacitor.isNativePlatform()) {
      return true;
    }
  } catch {
    // Fallback below
  }
  const ua = window.navigator.userAgent || "";
  return /; wv\)/i.test(ua) && /Android/i.test(ua);
}

export function LaunchSplash() {
  const [visible, setVisible] = React.useState(false);
  const [fading, setFading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    // Only show the 5-second opening splash inside the native Android APK.
    if (!isNativeAndroidApp()) {
      return;
    }

    try {
      if (window.sessionStorage.getItem(SPLASH_KEY) === "1") {
        return;
      }
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      // If sessionStorage is unavailable, still show once on cold mount
    }

    setVisible(true);
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / DURATION_MS) * 100));
      setProgress(pct);
      if (elapsed < DURATION_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setFading(true);
        window.setTimeout(() => {
          setVisible(false);
        }, 480);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  if (!visible) return null;

  const statusText =
    progress >= 100
      ? "READY"
      : progress >= 75
        ? "VERIFYING LOCAL ENGINE..."
        : progress >= 40
          ? "LOADING STATUTE CROSSWALKS..."
          : "INITIALIZING REGISTRY...";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="ClearChamber loading"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#160508] px-6 text-center transition-opacity duration-500 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Subtle radial burgundy & gold ambient backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, rgba(229,190,115,0.14) 0%, rgba(74,16,35,0.28) 38%, rgba(22,5,8,0) 68%)",
        }}
        aria-hidden="true"
      />

      <div className="relative flex flex-col items-center">
        {/* Twinkling brass-gold star accents flanking the top arc of the shield */}
        <svg
          viewBox="0 0 24 24"
          className="cc-star-twinkle absolute -left-7 top-4 h-5 w-5 text-[#F5D061]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="cc-star-twinkle-delay-1 absolute -top-5 left-1/2 h-4 w-4 -translate-x-1/2 text-[#DFC17E]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="cc-star-twinkle-delay-2 absolute -right-7 top-4 h-5 w-5 text-[#F5D061]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
        </svg>

        {/* Still Shield Logo with Metallic Rim-Light Sheen */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E5BE73]/45 bg-[#230812] p-2 shadow-[0_0_50px_rgba(229,190,115,0.22)]">
          <img
            src="/clearchamber-logo.png?v=3"
            alt="Clear Chamber"
            className="relative z-10 h-48 w-48 shrink-0 object-contain sm:h-56 sm:w-56"
          />
          <div
            className="cc-rim-sheen pointer-events-none absolute inset-0 z-20"
            aria-hidden="true"
          />
        </div>

        {/* Wordmark */}
        <p className="mt-6 font-serif text-3xl font-bold tracking-[0.06em] text-[#FFFEF9] sm:text-4xl">
          ClearChamber
        </p>
        <p className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-[#DFC17E]">
          Legal Notice Prep &amp; Registry
        </p>

        {/* Sleek Brass-Gold 5s Progress Bar */}
        <div className="mt-8 w-64 max-w-[80vw] sm:w-72">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full transition-[width] duration-75 ease-linear"
              style={{
                width: `${progress}%`,
                background:
                  "linear-gradient(90deg, #B48A3E 0%, #F5D061 60%, #DFC17E 100%)",
              }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#CBD5E1]">
            <span>{statusText}</span>
            <span className="text-[#F5D061]">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
