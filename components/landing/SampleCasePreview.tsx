"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Calendar, ShieldCheck, Sparkles } from "lucide-react";

export type LandingMode = "citizen" | "firm";

interface SampleCase {
  id: string;
  label: string;
  snippet: string;
  nextDate: string;
  terms: Array<{
    word: string;
    plain: string;
    firm: string;
    urgent?: boolean;
  }>;
  citizenSummary: string;
  firmSummary: string;
  citizenNextStep: string;
  firmNextStep: string;
}

const SAMPLE_CASES: SampleCase[] = [
  {
    id: "sms",
    label: "Hearing Date SMS",
    snippet:
      "Case adjourned to 15/01/2027 (next vaidha). Bring signed vakalatnama to avoid ex parte proceeding.",
    nextDate: "15 Jan 2027",
    terms: [
      {
        word: "Vaidha",
        plain: "Your next hearing date",
        firm: "Adjournment / Hearing Date · CPC Order XVII",
      },
      {
        word: "Vakalatnama",
        plain: "Paper authorizing your lawyer",
        firm: "Authority Instrument · CPC Order III Rule 4",
      },
      {
        word: "Ex Parte",
        plain: "Order passed if nobody shows up",
        firm: "Ex Parte Proceeding · CPC Order IX Rules 6 & 13",
        urgent: true,
      },
    ],
    citizenSummary:
      "Your hearing moved to 15 January 2027. Make sure your lawyer's signed permission slip is ready so the court doesn't decide without hearing you.",
    firmSummary:
      "Listing shifted to 15/01/2027. Verify executed Vakalatnama is on record before cause-list call to eliminate Order IX ex parte exposure.",
    citizenNextStep: "Save 15 Jan 2027 on your phone and confirm with your lawyer a week ahead.",
    firmNextStep: "Flag senior + junior calendar, confirm filing registry receipt, and lock pre-hearing checklist.",
  },
  {
    id: "notice",
    label: "Show Cause Notice",
    snippet:
      "Show cause notice issued for alleged deficiency in service. Submit written reply and sworn affidavit within 14 days.",
    nextDate: "Within 14 days",
    terms: [
      {
        word: "Show Cause Notice",
        plain: "Official letter asking for your side",
        firm: "Notice to Show Cause · Natural Justice",
        urgent: true,
      },
      {
        word: "Sworn Affidavit",
        plain: "Signed written facts sworn as true",
        firm: "Verification & Affidavit · CPC Order XIX",
      },
    ],
    citizenSummary:
      "Someone formally asked you to explain your side in writing within 14 days. You should gather receipts and send a clear, dated reply.",
    firmSummary:
      "14-day response window active. Stress-test maintainability, limitation, and documentary exhibits before executing counter-affidavit.",
    citizenNextStep: "Collect invoices, photos, and messages before drafting your written reply.",
    firmNextStep: "Run Plaintiff vs. Defense vs. Judge stress-test and queue partner sign-off before export.",
  },
  {
    id: "consumer",
    label: "Consumer Dispute",
    snippet:
      "Defective product refund denied after written complaint. Considering filing before the District Consumer Commission.",
    nextDate: "2-year limit",
    terms: [
      {
        word: "Defective Goods",
        plain: "Product did not work as promised",
        firm: "Deficiency / Defect · CPA 2019 ss. 2(10)–(11)",
      },
      {
        word: "District Commission",
        plain: "Local consumer court for claims up to ₹50 lakh",
        firm: "DCDRC Jurisdiction · CPA 2019 s. 34(1)",
      },
    ],
    citizenSummary:
      "Because you already sent a written complaint about a denied refund, this looks like a straightforward consumer dispute you can prepare calmly.",
    firmSummary:
      "Prima facie CPA 2019 matter within DCDRC pecuniary slab (≤ ₹50 lakh paid value). Verify Section 69 two-year limitation anchor.",
    citizenNextStep: "Keep your bill, photos of the issue, and proof of the seller's refusal together.",
    firmNextStep: "Compile chronological exhibit bundle, check notice service proof, and lock review gate.",
  },
];

export function SampleCasePreview({
  mode,
  onModeChange,
}: {
  mode: LandingMode;
  onModeChange: (mode: LandingMode) => void;
}) {
  const [selectedId, setSelectedId] = React.useState<string>(SAMPLE_CASES[0].id);
  const current = SAMPLE_CASES.find((c) => c.id === selectedId) ?? SAMPLE_CASES[0];
  const isFirm = mode === "firm";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-2xl rounded-3xl border border-[#E5BE73]/25 bg-[#240812]/65 p-5 text-left shadow-[0_32px_90px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:p-7"
    >
      {/* Top bar: Sample switcher + shared layoutId Mode Morph */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F8F4F0]/10 pb-4">
        <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#E5BE73]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Try a Sample Case</span>
        </div>

        <div className="relative inline-flex rounded-full border border-[#F8F4F0]/15 bg-[#120308]/70 p-1">
          {(["citizen", "firm"] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onModeChange(m)}
                className={`relative z-10 rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-wide transition-colors ${
                  active ? "text-[#19050C]" : "text-[#F8F4F0]/70 hover:text-[#F8F4F0]"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="hero-mode-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#E5BE73]"
                  />
                ) : null}
                {m === "citizen" ? "Citizen" : "Firm"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive sample pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {SAMPLE_CASES.map((sample) => {
          const active = sample.id === selectedId;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => setSelectedId(sample.id)}
              className={`relative rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                active
                  ? "text-[#F8F4F0]"
                  : "border border-[#F8F4F0]/10 text-[#D8C7CB]/70 hover:border-[#E5BE73]/40 hover:text-[#F8F4F0]"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="sample-case-pill"
                  transition={{ type: "spring", stiffness: 350, damping: 28 }}
                  className="absolute inset-0 -z-10 rounded-full border border-[#E5BE73]/50 bg-[#E5BE73]/15"
                />
              ) : null}
              {sample.label}
            </button>
          );
        })}
      </div>

      {/* Morphing live sample readout */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${current.id}-${mode}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 space-y-4"
        >
          {/* Incoming notice quote */}
          <div className="rounded-2xl border border-[#F8F4F0]/10 bg-[#140409]/70 px-4 py-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D8C7CB]/50">
              Incoming message
            </p>
            <p className="mt-1.5 font-serif text-base italic leading-relaxed text-[#F8F4F0]/90 sm:text-lg">
              &ldquo;{current.snippet}&rdquo;
            </p>
          </div>

          {/* Decoded terms */}
          <div className="flex flex-wrap gap-2">
            {current.terms.map((t) => (
              <span
                key={t.word}
                className={`rounded-full border px-3 py-1 text-[11px] font-medium ${
                  t.urgent
                    ? "border-[#E5BE73]/60 bg-[#E5BE73]/20 text-[#FCE5B2]"
                    : "border-[#F8F4F0]/15 bg-[#F8F4F0]/5 text-[#F8F4F0]/85"
                }`}
              >
                {t.word} → {isFirm ? t.firm : t.plain}
              </span>
            ))}
          </div>

          {/* Summary & next date */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-1.5">
              <p className="text-sm leading-relaxed text-[#F8F4F0]/90">
                {isFirm ? current.firmSummary : current.citizenSummary}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-[#D8C7CB]/70">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#E5BE73]" aria-hidden="true" />
                <span>{isFirm ? current.firmNextStep : current.citizenNextStep}</span>
              </p>
            </div>

            <div className="rounded-xl border border-[#E5BE73]/25 bg-[#19050B]/80 px-3.5 py-2.5 sm:text-right">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#E5BE73] sm:justify-end">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <span>Key Date</span>
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#F8F4F0]">
                {current.nextDate}
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Single calm action link */}
      <div className="mt-5 flex items-center justify-between border-t border-[#F8F4F0]/10 pt-4">
        <span className="text-[11px] text-[#D8C7CB]/55">
          Nothing leaves until you review and approve.
        </span>
        <Link
          href={isFirm ? "/firm" : "/workspace"}
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5BE73] transition-colors hover:text-[#FCE5B2]"
        >
          <span>{isFirm ? "Enter Firm Workspace" : "Try your own notice"}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </motion.div>
  );
}
