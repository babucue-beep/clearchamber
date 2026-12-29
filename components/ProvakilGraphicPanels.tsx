"use client";

import * as React from "react";
import { Check, Clock } from "lucide-react";
import { ALL_CODES_RECORDS, type AllCodesFamily } from "@/lib/allCodesSearch";

export interface StagePipelineProps {
  hasInput: boolean;
  hasResult: boolean;
  statutesCount: number;
  reviewConfirmed: boolean;
  flaggedForReview: boolean;
}

const PIPELINE_STEPS = [
  {
    id: 1,
    short: "Received",
    detail: "Notice text pasted or loaded from a sample docket.",
  },
  {
    id: 2,
    short: "Extracted",
    detail: "Zero-token local jargon and hearing-date extraction complete.",
  },
  {
    id: 3,
    short: "Statutes Mapped",
    detail: "IPC/CrPC/IEA citations crosswalked to BNS/BNSS/BSA with official links.",
  },
  {
    id: 4,
    short: "Verified",
    detail: "Human review confirmed or flagged for advocate verification.",
  },
  {
    id: 5,
    short: "Export Ready",
    detail: "Brief unlocked for copy, download, or A4 print handoff.",
  },
];

export function NoticeStagePipeline({
  hasInput,
  hasResult,
  statutesCount,
  reviewConfirmed,
  flaggedForReview,
}: StagePipelineProps) {
  const [selectedStep, setSelectedStep] = React.useState<number | null>(null);

  const completedStep = reviewConfirmed
    ? 5
    : hasResult && flaggedForReview
      ? 4
      : hasResult && statutesCount > 0
        ? 3
        : hasResult
          ? 2
          : hasInput
            ? 1
            : 0;

  const progressPct = Math.round((completedStep / 5) * 100);
  const activeDetail = PIPELINE_STEPS.find((s) => s.id === selectedStep);

  return (
    <div className="rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#F8F4F0]">
          Notice Stage Pipeline
        </p>
        <span className="rounded-full bg-[#E5BE73]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#E5BE73]">
          {progressPct}% Complete
        </span>
      </div>

      {/* Animated Blue Progress Rail */}
      <div className="relative mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[rgba(248,244,240,0.14)]">
        <div
          className="h-full rounded-full bg-[#E5BE73] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Clickable 5-Step Flow */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        {PIPELINE_STEPS.map((step) => {
          const isDone = step.id <= completedStep;
          const isCurrent = step.id === completedStep + 1;
          const isSelected = selectedStep === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() =>
                setSelectedStep((prev) => (prev === step.id ? null : step.id))
              }
              className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                isSelected
                  ? "border-[#E5BE73]/55 bg-[#E5BE73]/12 text-[#E5BE73]"
                  : isDone
                    ? "border-[#A6F4C5] bg-[#10B981]/14 text-[#6EE7B7]"
                    : isCurrent
                      ? "border-[#E5BE73]/55/40 bg-[#E5BE73]/12 text-[#E5BE73]"
                      : "border-[#F8F4F0]/12 bg-[#1C060D]/80 text-[#D8C7CB] hover:border-[#E5BE73]/25"
              }`}
            >
              {isDone ? (
                <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
              ) : (
                <span className="font-mono text-[10px] font-semibold">
                  {step.id}
                </span>
              )}
              <span>{step.short}</span>
            </button>
          );
        })}
      </div>

      {activeDetail ? (
        <p className="mt-2.5 rounded-lg border border-[#F8F4F0]/12 bg-[#1C060D]/80 px-3 py-2 text-xs text-[#D8C7CB]">
          <strong className="font-semibold text-[#F8F4F0]">
            Step {activeDetail.id} · {activeDetail.short}:
          </strong>{" "}
          {activeDetail.detail}
        </p>
      ) : null}
    </div>
  );
}

const SEGMENT_META: Array<{
  family: AllCodesFamily;
  color: string;
  short: string;
}> = [
  { family: "BNS / IPC", color: "#E5BE73", short: "BNS/IPC" },
  { family: "BNSS / CrPC", color: "#FCE5B2", short: "BNSS/CrPC" },
  { family: "BSA / IEA", color: "#D47A96", short: "BSA/IEA" },
  { family: "Special Acts", color: "#F59E0B", short: "Special" },
];

export function CodesBreakdownBar({
  onSelectFamily,
  compact = false,
}: {
  onSelectFamily: (family: AllCodesFamily) => void;
  compact?: boolean;
}) {
  const total = ALL_CODES_RECORDS.length;
  const counts = SEGMENT_META.map((seg) => ({
    ...seg,
    count: ALL_CODES_RECORDS.filter((r) => r.family === seg.family).length,
  }));

  return (
    <div className="w-full min-w-0">
      <div
        className={`flex w-full overflow-hidden rounded-full bg-[rgba(248,244,240,0.14)] ${
          compact ? "h-2" : "h-3"
        }`}
        role="group"
        aria-label="Indexed codes breakdown"
      >
        {counts.map((seg) => (
          <button
            key={seg.family}
            type="button"
            title={`${seg.family}: ${seg.count} records — click to filter`}
            onClick={() => onSelectFamily(seg.family)}
            style={{
              width: `${(seg.count / total) * 100}%`,
              backgroundColor: seg.color,
            }}
            className="h-full transition-opacity hover:opacity-80 focus:outline-none"
          />
        ))}
      </div>

      {!compact ? (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {counts.map((seg) => (
            <button
              key={seg.family}
              type="button"
              onClick={() => onSelectFamily(seg.family)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#F8F4F0]/12 bg-[#1C060D]/80 px-2 py-1 text-[10.5px] font-medium text-[#D8C7CB] transition hover:border-[#E5BE73]/60 hover:bg-[#E5BE73]/15 hover:text-[#FCE5B2]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span>{seg.short}</span>
              <span className="font-mono font-semibold text-[#F8F4F0]">
                {seg.count}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function BarCouncilRadialMeter({
  verifiedCount = 13,
  totalCount = 13,
  size = 42,
}: {
  verifiedCount?: number;
  totalCount?: number;
  size?: number;
}) {
  const pct = totalCount > 0 ? Math.min(100, Math.round((verifiedCount / totalCount) * 100)) : 0;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (pct / 100) * circ;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`${pct}% verified institutional records`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(248,244,240,0.14)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#027A48"
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute font-mono text-[9.5px] font-bold text-[#6EE7B7]">
        {pct}%
      </span>
    </div>
  );
}

export function DeadlineTimeline({
  nextDateText,
  daysAway,
  hasResult,
}: {
  nextDateText?: string | null;
  daysAway?: number | null;
  hasResult: boolean;
}) {
  const nodes = [
    {
      title: "Notice Date",
      subtitle: hasResult ? "Text parsed locally" : "Paste notice to begin",
      dotClass: hasResult ? "bg-[#6EE7B7]" : "bg-[#94A3B8]",
      badgeClass: hasResult
        ? "bg-[#10B981]/14 text-[#6EE7B7]"
        : "bg-[#1C060D]/80 text-[#D8C7CB]",
      badgeText: hasResult ? "Logged" : "Pending",
    },
    {
      title: "Filing / Reply Window",
      subtitle: hasResult
        ? "Verify annexures & vakalatnama"
        : "Check reply deadlines",
      dotClass: hasResult ? "bg-[#B54708]" : "bg-[#CBD5E1]",
      badgeClass: hasResult
        ? "bg-[#E5BE73]/14 text-[#FCE5B2]"
        : "bg-[#1C060D]/80 text-[#D8C7CB]",
      badgeText: hasResult ? "Review" : "Upcoming",
    },
    {
      title: "Next Hearing Date",
      subtitle: nextDateText
        ? daysAway !== null && daysAway !== undefined
          ? daysAway > 0
            ? `${nextDateText} · in ${daysAway}d`
            : daysAway === 0
              ? `${nextDateText} · today`
              : `${nextDateText} · ${Math.abs(daysAway)}d ago`
          : nextDateText
        : "No date detected yet",
      dotClass: nextDateText ? "bg-[#E5BE73]" : "bg-[#CBD5E1]",
      badgeClass: nextDateText
        ? "bg-[#E5BE73]/12 text-[#E5BE73]"
        : "bg-[#1C060D]/80 text-[#D8C7CB]",
      badgeText: nextDateText ? "Scheduled" : "TBD",
    },
  ];

  return (
    <div className="rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/80 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-[#F8F4F0]">
          <Clock className="h-4 w-4 text-[#E5BE73]" aria-hidden="true" />
          Notice &amp; Deadline Timeline
        </p>
      </div>

      <ol className="relative mt-4 space-y-4 border-l border-[#F8F4F0]/12 pl-4">
        {nodes.map((node) => (
          <li key={node.title} className="relative">
            <span
              className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${node.dotClass}`}
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-xs font-semibold text-[#F8F4F0]">
                {node.title}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold ${node.badgeClass}`}
              >
                {node.badgeText}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-[#D8C7CB]">
              {node.subtitle}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
