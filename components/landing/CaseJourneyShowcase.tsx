"use client";

import * as React from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Calendar, CheckCircle2, FileText, Gavel, MailWarning } from "lucide-react";
import type { LandingMode } from "./SampleCasePreview";

interface JourneyStage {
  id: string;
  step: string;
  title: string;
  shortTitle: string;
  icon: React.ComponentType<{ className?: string }>;
  dateStamp: string;
  citizenHeadline: string;
  firmHeadline: string;
  citizenDetail: string;
  firmDetail: string;
  dossierTitle: string;
  dossierStatus: string;
  highlights: string[];
}

const STAGES: JourneyStage[] = [
  {
    id: "filing",
    step: "01",
    title: "Filing",
    shortTitle: "Filing",
    icon: FileText,
    dateStamp: "Day 01 · Intake",
    citizenHeadline: "Start with a photo, message, or rough note.",
    firmHeadline: "Structured intake with instant jargon detection.",
    citizenDetail:
      "You don't need legal words to begin. Paste a message or describe what happened—ClearChamber turns it into one clean timeline.",
    firmDetail:
      "Every incoming PDF, summons, or client brief is checked against local court terminology and statutory packs before a single model call.",
    dossierTitle: "Matter File #CC-2026-041",
    dossierStatus: "Sorted & Tagged",
    highlights: [
      "Original notice preserved alongside plain notes",
      "Key dates pulled to the top automatically",
      "Zero accidental overwrites of source records",
    ],
  },
  {
    id: "notice",
    step: "02",
    title: "Notice",
    shortTitle: "Notice",
    icon: MailWarning,
    dateStamp: "Day 04 · Reply Window",
    citizenHeadline: "Understand every warning before the clock runs down.",
    firmHeadline: "Spot limitation, defects & missing exhibits early.",
    citizenDetail:
      "Words like 'show cause' or 'vakalatnama' are translated calmly so you know what is actually being asked and by when.",
    firmDetail:
      "Review response deadlines, service completion, and potential Order 7 Rule 11 or jurisdiction objections inside one calm view.",
    dossierTitle: "Show Cause Reply Window",
    dossierStatus: "14 Days Remaining",
    highlights: [
      "Urgent phrases highlighted without panic language",
      "Checklist of receipts and proof to gather",
      "Clear written-reply draft held for human sign-off",
    ],
  },
  {
    id: "hearing",
    step: "03",
    title: "Hearing",
    shortTitle: "Hearing",
    icon: Calendar,
    dateStamp: "15 Jan · Next Vaidha",
    citizenHeadline: "Walk in prepared for your next hearing date.",
    firmHeadline: "Stress-test every argument before stepping into court.",
    citizenDetail:
      "See your next date (vaidha) clearly, check what papers to carry, and verify everything against the official court list.",
    firmDetail:
      "Run a focused Plaintiff vs. Defense vs. Judge simulation outline to expose weak points and tighten oral submissions.",
    dossierTitle: "Hearing Prep · Court Hall 4",
    dossierStatus: "Ready for Review",
    highlights: [
      "Side-by-side view of likely questions & answers",
      "Signed lawyer permission confirmed on file",
      "Every date traced back to its exact notice line",
    ],
  },
  {
    id: "order",
    step: "04",
    title: "Order",
    shortTitle: "Order",
    icon: Gavel,
    dateStamp: "Post-Hearing · Approved",
    citizenHeadline: "Know what the decision means and what comes next.",
    firmHeadline: "Immutable change log & review-gated export.",
    citizenDetail:
      "When a hearing wraps up, get a clear readout of the outcome, any follow-up deadline, and a clean summary you can save or share.",
    firmDetail:
      "Compare snapshots before and after each court update, log every diff event cleanly, and unlock exports only after partner sign-off.",
    dossierTitle: "Order & Follow-Up Record",
    dossierStatus: "Human Approved",
    highlights: [
      "Export button stays locked until you tick review",
      "Before & after record of hearing updates",
      "Calm summary ready for clients or senior counsel",
    ],
  },
];

export function CaseJourneyShowcase({ mode }: { mode: LandingMode }) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const isFirm = mode === "firm";

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const progressScaleY = useTransform(scrollYProgress, [0, 1], [0.12, 1]);
  const dossierY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  React.useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      const idx = Math.min(STAGES.length - 1, Math.max(0, Math.floor(latest * STAGES.length)));
      setActiveIndex(idx);
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  const active = STAGES[activeIndex] ?? STAGES[0];
  const ActiveIcon = active.icon;

  return (
    <section
      id="journey"
      ref={containerRef}
      className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-36"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-2xl"
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#E5BE73]">
          One Living Case File
        </p>
        <h2 className="mt-4 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#F8F4F0] sm:text-6xl">
          Follow a matter from first notice to final order.
        </h2>
        <p className="mt-5 text-base leading-relaxed text-[#D8C7CB]/80 sm:text-lg">
          Scroll down or tap any stage to watch how ClearChamber keeps every word, deadline, and decision clear.
        </p>
      </motion.div>

      <div className="mt-16 grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        {/* Left: Scroll-linked step rail */}
        <div className="relative pl-8">
          {/* Background line */}
          <div
            className="absolute bottom-2 left-2.5 top-2 w-px bg-[#F8F4F0]/12"
            aria-hidden="true"
          />
          {/* Scroll-driven gold line */}
          <motion.div
            style={{ scaleY: progressScaleY, transformOrigin: "top" }}
            className="absolute bottom-2 left-2.5 top-2 w-[2px] -translate-x-[0.5px] bg-gradient-to-b from-[#E5BE73] to-[#FCE5B2]"
            aria-hidden="true"
          />

          <div className="space-y-4">
            {STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-full rounded-2xl border p-5 text-left transition-colors sm:p-6 ${
                    isActive
                      ? "border-[#E5BE73]/40 bg-[#2C0B16]/75"
                      : "border-transparent bg-transparent hover:border-[#F8F4F0]/10 hover:bg-[#F8F4F0]/[0.03]"
                  }`}
                >
                  {/* Rail dot */}
                  <span
                    className={`absolute -left-[29px] top-7 h-3 w-3 rounded-full border transition-all ${
                      isActive
                        ? "scale-125 border-[#E5BE73] bg-[#E5BE73] shadow-[0_0_16px_rgba(229,190,115,0.7)]"
                        : "border-[#F8F4F0]/30 bg-[#1B060D]"
                    }`}
                    aria-hidden="true"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E5BE73]">
                      Step {stage.step} · {stage.title}
                    </span>
                    <span className="font-mono text-[10px] text-[#D8C7CB]/55">
                      {stage.dateStamp}
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-xl font-medium text-[#F8F4F0] sm:text-2xl">
                    {isFirm ? stage.firmHeadline : stage.citizenHeadline}
                  </p>
                  {isActive ? (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.3 }}
                      className="mt-2 text-sm leading-relaxed text-[#D8C7CB]/80"
                    >
                      {isFirm ? stage.firmDetail : stage.citizenDetail}
                    </motion.p>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Live Morphing Mock Case Dossier */}
        <motion.div
          style={{ y: dossierY }}
          className="lg:sticky lg:top-24"
        >
          <div className="relative overflow-hidden rounded-3xl border border-[#E5BE73]/30 bg-gradient-to-br from-[#2E0B17]/90 via-[#1E070F]/95 to-[#14040A]/95 p-6 shadow-[0_36px_100px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:p-9">
            {/* Soft ambient glow */}
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#E5BE73]/12 blur-3xl"
              aria-hidden="true"
            />

            {/* Stage progress pills with shared layoutId */}
            <div className="relative flex flex-wrap gap-2 border-b border-[#F8F4F0]/10 pb-5">
              {STAGES.map((stage, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors ${
                      isActive ? "text-[#19050C]" : "text-[#D8C7CB]/60 hover:text-[#F8F4F0]"
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="dossier-stage-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 -z-10 rounded-full bg-[#E5BE73]"
                      />
                    ) : null}
                    {stage.shortTitle}
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${active.id}-${mode}`}
                initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="mt-7 space-y-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E5BE73]">
                      {active.dateStamp} · {isFirm ? "Firm View" : "Citizen View"}
                    </p>
                    <h3 className="mt-2 font-serif text-3xl font-semibold text-[#F8F4F0]">
                      {active.dossierTitle}
                    </h3>
                  </div>
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E5BE73]/30 bg-[#E5BE73]/10 text-[#E5BE73]">
                    <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-[#E5BE73]/35 bg-[#E5BE73]/12 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#FCE5B2]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5BE73]" />
                  <span>{active.dossierStatus}</span>
                </div>

                <p className="text-sm leading-relaxed text-[#D8C7CB]/85 sm:text-base">
                  {isFirm ? active.firmDetail : active.citizenDetail}
                </p>

                <ul className="space-y-3 border-t border-[#F8F4F0]/10 pt-5">
                  {active.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-[#F8F4F0]/90"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E5BE73]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
