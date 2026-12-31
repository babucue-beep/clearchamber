"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Gavel, Scale, ShieldCheck } from "lucide-react";
import { FloatingMenuDrawer } from "./FloatingMenuDrawer";
import { SampleCasePreview, type LandingMode } from "./SampleCasePreview";
import { CaseJourneyShowcase } from "./CaseJourneyShowcase";

export function ClearChamberLanding() {
  const [mode, setMode] = React.useState<LandingMode>("citizen");
  const isFirm = mode === "firm";

  const { scrollYProgress } = useScroll();
  const emblemY = useTransform(scrollYProgress, [0, 0.35], [0, -48]);
  const emblemScale = useTransform(scrollYProgress, [0, 0.35], [1, 0.92]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.4], [0.55, 0.15]);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#16050B] text-[#F8F4F0] selection:bg-[#E5BE73] selection:text-[#1A050C]">
      {/* Subtle hairline scroll-progress indicator along very top edge */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
        className="fixed left-0 right-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#8E2A48] via-[#E5BE73] to-[#FCE5B2]"
        aria-hidden="true"
      />

      {/* Minimal Floating Menu Trigger + Animated Drawer (zero fixed top header) */}
      <FloatingMenuDrawer activeMode={mode} onSelectMode={setMode} />

      {/* Layered Ambient Deep Burgundy Background */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,#4A1023_0%,#250812_42%,#14040A_100%)]"
        aria-hidden="true"
      />
      <motion.div
        style={{ opacity: glowOpacity }}
        className="pointer-events-none fixed left-1/2 top-16 -z-10 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[#B94668]/20 blur-[120px]"
        aria-hidden="true"
      />

      {/* 1. Full-Viewport Cinematic Hero */}
      <section
        id="hero"
        className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col items-center justify-center px-5 py-16 text-center sm:px-8 sm:py-20"
      >
        <motion.div
          style={{ y: emblemY, scale: emblemScale }}
          className="flex flex-col items-center"
        >
          {/* Lady Justice Shield Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center"
          >
            <div className="relative h-24 w-24 overflow-hidden rounded-2xl border border-[#E5BE73]/35 bg-[#260813]/80 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:h-28 sm:w-28">
              <img
                src="/clearchamber-logo.png?v=3"
                alt="ClearChamber Lady Justice Shield Emblem"
                className="h-full w-full object-contain"
              />
              <span
                className="cc-rim-sheen pointer-events-none absolute inset-0"
                aria-hidden="true"
              />
            </div>

            <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-[0.34em] text-[#E5BE73]">
              ★ Clear Chamber ★
            </p>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-4xl font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#F8F4F0] sm:text-6xl lg:text-7xl"
          >
            {isFirm
              ? "Calm precision for every matter in your chamber."
              : "Court notices, turned into plain English."}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl text-sm leading-relaxed text-[#D8C7CB]/80 sm:text-base"
          >
            {isFirm
              ? "Decode regional terminology, verify dates, and rehearse arguments before filing—with human approval locked before anything leaves."
              : "No confusing Latin, no scary guesswork. See what a notice actually means, spot your next date, and prepare calmly."}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href={isFirm ? "/firm" : "/workspace"}
              className="inline-flex items-center gap-2 rounded-full bg-[#E5BE73] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#19050C] shadow-[0_10px_30px_rgba(229,190,115,0.28)] transition hover:bg-[#FCE5B2]"
            >
              <span>{isFirm ? "Open Firm Workspace" : "Open Notice Reader"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href={isFirm ? "/firm/rti" : "/rti"}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5BE73]/45 bg-[#260813]/75 px-5 py-2.5 text-xs font-semibold tracking-wide text-[#F8F4F0] backdrop-blur-xl transition hover:border-[#E5BE73] hover:text-[#E5BE73]"
            >
              <Gavel className="h-3.5 w-3.5 text-[#E5BE73]" aria-hidden="true" />
              <span>RTI Tracker · Drafter</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Single interactive focal point inside the hero */}
        <div className="mt-10 w-full sm:mt-12">
          <SampleCasePreview mode={mode} onModeChange={setMode} />
        </div>

        {/* Gentle scroll cue */}
        <motion.a
          href="#journey"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mt-10 inline-flex flex-col items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.26em] text-[#D8C7CB]/50 transition-colors hover:text-[#E5BE73]"
        >
          <span>Scroll the case journey</span>
          <motion.span
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        </motion.a>
      </section>

      {/* 2. Scroll-linked Case Journey Showcase (Filing → Notice → Hearing → Order) */}
      <CaseJourneyShowcase mode={mode} />

      {/* 3. Shared layoutId Citizen ↔ Firm Mode Morph Band */}
      <section
        id="modes"
        className="mx-auto max-w-5xl px-5 py-24 sm:px-8 sm:py-32"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-[2rem] border border-[#E5BE73]/25 bg-gradient-to-br from-[#2B0915]/85 to-[#18050C]/90 p-8 shadow-[0_30px_90px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:p-14"
        >
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E5BE73]">
                Two Modes · One Calm Workspace
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#F8F4F0] sm:text-5xl">
                Switch how you read the room.
              </h2>
            </div>

            <div className="relative inline-flex rounded-full border border-[#F8F4F0]/15 bg-[#120308]/80 p-1">
              {(["citizen", "firm"] as const).map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`relative z-10 rounded-full px-5 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
                      active ? "text-[#19050C]" : "text-[#F8F4F0]/75 hover:text-[#F8F4F0]"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="band-mode-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-full bg-[#E5BE73]"
                      />
                    ) : null}
                    {m === "citizen" ? "Citizen Mode" : "Firm Mode"}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 grid grid-cols-1 gap-8 border-t border-[#F8F4F0]/10 pt-10 md:grid-cols-2"
            >
              <div className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E5BE73]/30 bg-[#E5BE73]/10 text-[#E5BE73]">
                  {isFirm ? (
                    <Scale className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <h3 className="font-serif text-2xl font-medium text-[#F8F4F0]">
                  {isFirm
                    ? "Built for chambers that cannot afford blind spots."
                    : "Built for people facing a notice for the first time."}
                </h3>
                <p className="text-sm leading-relaxed text-[#D8C7CB]/80 sm:text-base">
                  {isFirm
                    ? "Surface standard legal terms, compare opposing perspectives before hearing day, and keep every final export behind partner approval."
                    : "Read every notice in everyday words, spot urgent dates immediately, and walk into your conversation with a lawyer feeling prepared."}
                </p>
              </div>

              <div className="flex flex-col justify-between gap-6">
                <ul className="space-y-3 text-sm text-[#F8F4F0]/90">
                  {(isFirm
                    ? [
                        "Standard legal terms paired beside local court wording",
                        "Single-round Plaintiff, Defense & Judge prep outline",
                        "Mandatory human sign-off before any brief is exported",
                      ]
                    : [
                        "Clear explanations for terms like vaidha and ex parte",
                        "Simple checklist of documents to keep ready",
                        "Private preparation — never sends anything without you",
                      ]
                  ).map((line) => (
                    <li key={line} className="flex items-start gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5BE73]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center gap-3">
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-block"
                  >
                    <Link
                      href={isFirm ? "/firm" : "/workspace"}
                      className="inline-flex items-center gap-2 rounded-full bg-[#E5BE73] px-7 py-3.5 text-sm font-semibold text-[#19050C] shadow-[0_12px_40px_rgba(229,190,115,0.28)] transition hover:bg-[#FCE5B2]"
                    >
                      <span>{isFirm ? "Open Firm Workspace" : "Open Citizen Workspace"}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </motion.div>
                  <Link
                    href={isFirm ? "/firm/rti" : "/rti"}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E5BE73]/40 bg-[#260813]/75 px-6 py-3.5 text-sm font-semibold text-[#F8F4F0] transition hover:border-[#E5BE73] hover:text-[#E5BE73]"
                  >
                    <Gavel className="h-4 w-4 text-[#E5BE73]" aria-hidden="true" />
                    <span>RTI Tracker</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Quiet, spacious footer */}
      <footer className="mx-auto max-w-6xl border-t border-[#F8F4F0]/10 px-5 py-12 text-center sm:px-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E5BE73]">
          ★ Clear Chamber ★
        </p>
        <p className="mt-3 text-xs leading-relaxed text-[#D8C7CB]/65">
          AI legal preparation and simulation workspace — not a law firm. Always verify hearing dates and filings against official court records.
        </p>
      </footer>
    </div>
  );
}
