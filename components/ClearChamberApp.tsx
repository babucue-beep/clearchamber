"use client";

import * as React from "react";
import {
  AlertCircle,
  Briefcase,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileSearch,
  FileText,
  Flag,
  Info,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Printer,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  detectJargon,
  type ClearChamberMode,
  type JargonDetectionResult,
} from "@/lib/jargon_matcher";

type ViewId = "reader" | "samples" | "checklist" | "export";

interface SampleNotice {
  id: string;
  category: "Summons" | "Legal Notice" | "Court Message";
  title: string;
  tag: string;
  summary: string;
  text: string;
}

interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  source?: string;
}

interface SimulationOutline {
  plaintiff: string[];
  defense: string[];
  bench: string[];
}

const SAMPLE_NOTICES: SampleNotice[] = [
  {
    id: "summons",
    category: "Summons",
    title: "Civil Court Summons & Adjournment",
    tag: "CPC Order V",
    summary:
      "Official summons issued to respondent with an adjourned hearing date and filing deadline.",
    text: "Official court summons served on respondent in civil recovery suit. Hearing adjourned to 28/02/2027 (next vaidha). File written statement and sworn affidavit with signed vakalatnama before the next hearing date to avoid an ex parte order.",
  },
  {
    id: "legal-notice",
    category: "Legal Notice",
    title: "Consumer Show Cause & Deficiency Notice",
    tag: "IN-CPA-2019",
    summary:
      "Show cause notice alleging deficiency in service with a counter-affidavit deadline.",
    text: "Show cause notice issued for deficiency in service and unfair trade practice regarding delayed product delivery and refund refusal. Matter listed on 15/01/2027. File counter affidavit with documentary annexures and vakalatnama to avoid ex parte order.",
  },
  {
    id: "court-message",
    category: "Court Message",
    title: "eCourts SMS / Interim Stay Listing",
    tag: "Urgent",
    summary:
      "Short court SMS alert for an interlocutory application and caveat petition hearing.",
    text: "Case Alert: Caveat petition u/s 148A CPC recorded. Interlocutory application seeking interim stay order listed on 10/01/2027 (next vaidha). Keep prior notice copies, payment receipts, and affidavit ready for bench verification.",
  },
];

export function ClearChamberApp({
  initialMode = "b2c_citizen",
}: {
  initialMode?: ClearChamberMode;
}) {
  const [mode, setMode] = React.useState<ClearChamberMode>(initialMode);
  const [activeView, setActiveView] = React.useState<ViewId>("reader");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const [input, setInput] = React.useState("");
  const [result, setResult] = React.useState<JargonDetectionResult | null>(null);
  const [simulation, setSimulation] = React.useState<SimulationOutline | null>(null);
  const [simLoading, setSimLoading] = React.useState(false);

  const [selectedJargonTerm, setSelectedJargonTerm] = React.useState<string | null>(null);
  const [flaggedForReview, setFlaggedForReview] = React.useState(false);
  const [reviewConfirmed, setReviewConfirmed] = React.useState(false);
  const [copiedSummary, setCopiedSummary] = React.useState(false);
  const [datesAddedToast, setDatesAddedToast] = React.useState(false);

  const [checklist, setChecklist] = React.useState<ChecklistItem[]>([
    {
      id: "init-1",
      label: "Verify the notice reference number against official court records (eCourts).",
      done: false,
      source: "Default",
    },
    {
      id: "init-2",
      label: "Gather payment receipts, prior emails, and signed acknowledgement copies.",
      done: false,
      source: "Default",
    },
  ]);
  const [newTaskText, setNewTaskText] = React.useState("");

  const isFirm = mode === "b2b_firm";

  const completedCount = checklist.filter((i) => i.done).length;
  const progressPct =
    checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const runAnalysis = React.useCallback(
    async (textToAnalyze: string, targetMode: ClearChamberMode = mode) => {
      const trimmed = textToAnalyze.trim();
      if (!trimmed) return;

      // Always run local 0-token jargon detection first
      const localResult = detectJargon(trimmed);
      setResult(localResult);
      setSelectedJargonTerm(localResult.matches[0]?.term ?? null);
      setReviewConfirmed(false);
      setDatesAddedToast(false);

      // Fetch deterministic single-round outline from /api/simulate
      setSimLoading(true);
      try {
        const res = await fetch("/api/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: trimmed, mode: targetMode }),
        });
        if (res.ok) {
          const data = (await res.json()) as { simulation?: SimulationOutline };
          if (data.simulation) {
            setSimulation(data.simulation);
          }
        }
      } catch {
        // Offline / fallback: local detection still works at 100%
        setSimulation(null);
      } finally {
        setSimLoading(false);
      }
    },
    [mode],
  );

  const handleAnalyzeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAnalysis(input, mode);
  };

  const handleLoadSample = (sample?: SampleNotice) => {
    const chosen = sample ?? SAMPLE_NOTICES[1];
    setInput(chosen.text);
    setActiveView("reader");
    setMobileMenuOpen(false);
    void runAnalysis(chosen.text, mode);
  };

  const handleReset = () => {
    setInput("");
    setResult(null);
    setSimulation(null);
    setSelectedJargonTerm(null);
    setFlaggedForReview(false);
    setReviewConfirmed(false);
    setCopiedSummary(false);
    setDatesAddedToast(false);
  };

  const handleSwitchMode = (nextMode: ClearChamberMode) => {
    setMode(nextMode);
    if (result && input.trim()) {
      void runAnalysis(input, nextMode);
    }
  };

  const buildBriefText = () => {
    if (!result) return "";
    const lines = [
      `CLEARCHAMBER PREP SUMMARY (${isFirm ? "FIRM MODE" : "CITIZEN MODE"})`,
      ...(isFirm ? [`Pack ID: ${result.pack_id}`] : []),
      `Flagged for Advocate Review: ${flaggedForReview ? "YES" : "NO"}`,
      "",
      "PLAIN-ENGLISH SUMMARY",
      result.plain_summary,
      "",
      "FLAGGED JARGON",
      ...(result.matches.length > 0
        ? result.matches.map((m) =>
            isFirm
              ? `- ${m.badge_label} | ${m.standard_legal_term} — ${m.plain_english} (${m.citation})`
              : `- ${m.badge_label}: ${m.plain_english}`,
          )
        : ["- No court jargon detected."]),
      "",
      "KEY DATES & SUGGESTED NEXT STEPS",
      `Next Vaidha: ${result.next_vaidha ? result.next_vaidha.date_text : "Not detected"}`,
      ...result.action_checklist.map((step) => `- [ ] ${step}`),
      ...(isFirm && simulation
        ? [
            "",
            "SINGLE-ROUND COURTROOM OUTLINE",
            "Plaintiff / Complainant:",
            ...simulation.plaintiff.map((p) => `- ${p}`),
            "Defense / Respondent:",
            ...simulation.defense.map((p) => `- ${p}`),
            "Bench / Judge Focus:",
            ...simulation.bench.map((p) => `- ${p}`),
          ]
        : []),
      "",
      "LEGAL DISCLAIMER",
      "ClearChamber provides plain-English notice preparation and workflow assistance only—not legal advice. Outputs should be reviewed by a qualified advocate before court filing.",
    ];
    return lines.join("\n");
  };

  const handleCopySummary = async () => {
    if (!result) return;
    const text = buildBriefText();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleDownloadBrief = () => {
    if (!result || !reviewConfirmed) return;
    const blob = new Blob([buildBriefText()], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = isFirm
      ? `clearchamber-firm-${result.pack_id.toLowerCase()}.txt`
      : "clearchamber-prep-brief.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintBrief = () => {
    if (!result || !reviewConfirmed) return;
    window.print();
  };

  const handleAddDatesToChecklist = () => {
    if (!result) return;
    setChecklist((prev) => {
      const existing = new Set(prev.map((i) => i.label.toLowerCase()));
      const additions: ChecklistItem[] = [];
      for (const step of result.action_checklist) {
        if (!existing.has(step.toLowerCase())) {
          additions.push({
            id: `gen-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            label: step,
            done: false,
            source: result.next_vaidha?.date_text ?? "Notice",
          });
        }
      }
      return [...additions, ...prev];
    });
    setDatesAddedToast(true);
    window.setTimeout(() => setDatesAddedToast(false), 2500);
  };

  const handleAddCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    setChecklist((prev) => [
      {
        id: `custom-${Date.now()}`,
        label: trimmed,
        done: false,
        source: "Custom",
      },
      ...prev,
    ]);
    setNewTaskText("");
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    );
  };

  const deleteChecklistItem = (id: string) => {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  };

  const navItems: Array<{
    id: ViewId | "firm-toggle";
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      id: "reader",
      label: "Notice Reader",
      icon: FileSearch,
      active: activeView === "reader",
      onClick: () => {
        setActiveView("reader");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "samples",
      label: "Sample Notices",
      icon: FileText,
      badge: `${SAMPLE_NOTICES.length}`,
      active: activeView === "samples",
      onClick: () => {
        setActiveView("samples");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "checklist",
      label: "Next-Date Checklist",
      icon: CalendarClock,
      badge: `${completedCount}/${checklist.length}`,
      active: activeView === "checklist",
      onClick: () => {
        setActiveView("checklist");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "firm-toggle",
      label: "Firm Mode",
      icon: Briefcase,
      badge: isFirm ? "ON" : "OFF",
      active: isFirm,
      onClick: () => {
        handleSwitchMode(isFirm ? "b2c_citizen" : "b2b_firm");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "export",
      label: "Review-Gated Export",
      icon: ShieldCheck,
      active: activeView === "export",
      onClick: () => {
        setActiveView("export");
        setMobileMenuOpen(false);
      },
    },
  ];

  const activeJargonDetail =
    result?.matches.find((m) => m.term === selectedJargonTerm) ??
    result?.matches[0] ??
    null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F9] text-[#0F172A]">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Sidebar Toggle + Branding */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition hover:border-[#CBD5E1] hover:text-[#0F172A] lg:inline-flex"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setActiveView("reader")}
              className="flex items-center gap-2.5 text-left focus:outline-none"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] font-mono text-sm font-bold tracking-tight text-white shadow-sm">
                CC
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-[15px] font-bold tracking-tight text-[#0F172A]">
                  ClearChamber
                </span>
                <span className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-[#64748B]">
                  Legal Notice Prep
                </span>
              </span>
            </button>
          </div>

          {/* Center: Citizen ↔ Firm Mode Switcher */}
          <div className="hidden items-center gap-3 md:flex">
            <div
              role="group"
              aria-label="Workspace mode"
              className="flex items-center rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1"
            >
              <button
                type="button"
                onClick={() => handleSwitchMode("b2c_citizen")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  !isFirm
                    ? "bg-[#0F172A] text-white shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode("b2b_firm")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  isFirm
                    ? "bg-[#0F172A] text-white shadow-sm"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Firm
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[10px] font-medium text-[#1E3A5F]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              0-Token Local Engine
            </span>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadSample()}
              className="hidden items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F172A] hover:bg-[#F8FAFC] sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
              Load Sample
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569] transition hover:border-[#CBD5E1] hover:text-[#0F172A]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear / Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-[1px]"
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col border-r border-[#E2E8F0] bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] font-mono text-xs font-bold text-white">
                  CC
                </span>
                <span className="text-sm font-bold text-[#0F172A]">
                  ClearChamber
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      item.active
                        ? "bg-[#0F172A] text-white"
                        : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                          item.active
                            ? "bg-white/15 text-white"
                            : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Body Layout: Collapsible Left Sidebar + Spacious Main Canvas */}
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-all duration-200 lg:flex ${
            sidebarOpen ? "w-64" : "w-[72px]"
          }`}
        >
          <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Primary">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={!sidebarOpen ? item.label : undefined}
                  onClick={item.onClick}
                  className={`flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    sidebarOpen ? "justify-between" : "justify-center"
                  } ${
                    item.active
                      ? "bg-[#0F172A] text-white shadow-sm"
                      : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {sidebarOpen ? <span>{item.label}</span> : null}
                  </span>
                  {sidebarOpen && item.badge ? (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        item.active
                          ? "bg-white/15 text-white"
                          : item.id === "firm-toggle" && isFirm
                            ? "bg-[#1E3A5F] text-white"
                            : "bg-[#F1F5F9] text-[#64748B]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {sidebarOpen ? (
            <div className="m-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#0F172A]">
                <span>Checklist Progress</span>
                <span className="font-mono text-[#64748B]">{progressPct}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#0F172A] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-[#64748B]">
                {completedCount} of {checklist.length} action items completed.
              </p>
            </div>
          ) : null}
        </aside>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* Active View Header */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#1E3A5F]">
                  {isFirm ? "Firm Mode · B2B Triage" : "Citizen Mode · Notice Prep"}
                </span>
                {isFirm ? (
                  <span className="rounded border border-[#CBD5E1] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0F172A]">
                    {result?.pack_id ?? "IN-CPA-2019"}
                  </span>
                ) : null}
                {flaggedForReview ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800">
                    <Flag className="h-3 w-3" aria-hidden="true" />
                    Flagged for Advocate Review
                  </span>
                ) : null}
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                {activeView === "reader"
                  ? "Interactive Notice Reader"
                  : activeView === "samples"
                    ? "Sample Notices Library"
                    : activeView === "checklist"
                      ? "Next-Date Action Checklist"
                      : "Review-Gated Export"}
              </h1>
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <div className="flex items-center rounded-lg border border-[#E2E8F0] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => handleSwitchMode("b2c_citizen")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    !isFirm ? "bg-[#0F172A] text-white" : "text-[#475569]"
                  }`}
                >
                  Citizen
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode("b2b_firm")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    isFirm ? "bg-[#0F172A] text-white" : "text-[#475569]"
                  }`}
                >
                  Firm
                </button>
              </div>
            </div>
          </div>

          {/* VIEW 1: NOTICE READER (Two-Column Split Layout) */}
          {activeView === "reader" ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* Left Column: Paste Box */}
                <form
                  onSubmit={handleAnalyzeSubmit}
                  className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm xl:col-span-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="cc-notice-input"
                      className="text-sm font-bold text-[#0F172A]"
                    >
                      Paste Notice or Court Message
                    </label>
                    <span className="font-mono text-[11px] text-[#64748B]">
                      {input.length} chars
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Runs zero-token local detection first—nothing leaves your browser
                    for jargon &amp; date extraction.
                  </p>

                  <textarea
                    id="cc-notice-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    rows={10}
                    placeholder="Paste a summons, show cause notice, legal notice, or eCourts SMS alert here..."
                    className="mt-4 w-full flex-1 resize-none rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F172A]/10"
                  />

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadSample()}
                        className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC]"
                      >
                        Load Sample
                      </button>
                      {input ? (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="rounded-lg px-2.5 py-2 text-xs font-medium text-[#64748B] transition hover:text-[#0F172A]"
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>

                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <FileSearch className="h-4 w-4" aria-hidden="true" />
                      Analyze Notice
                    </button>
                  </div>
                </form>

                {/* Right Column: Live Structured Output */}
                <div className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm xl:col-span-7">
                  {!result ? (
                    <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#1E3A5F]">
                        <Scale className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <h2 className="mt-4 text-base font-bold text-[#0F172A]">
                        Ready to read your notice
                      </h2>
                      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#64748B]">
                        Paste any court message, summons, or legal notice on the left
                        (or click <strong className="text-[#0F172A]">Load Sample</strong>)
                        to get a plain-English summary, flagged jargon, key dates, and
                        suggested next steps.
                      </p>
                      <div className="mt-5 flex flex-wrap justify-center gap-2">
                        {SAMPLE_NOTICES.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleLoadSample(s)}
                            className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F172A] hover:bg-white"
                          >
                            Try {s.category}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Plain-English Summary */}
                      <section>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#64748B]">
                            Plain-English Summary
                          </h2>
                          <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#1E3A5F]">
                            {result.matches.length} term
                            {result.matches.length === 1 ? "" : "s"} flagged
                          </span>
                        </div>
                        <p className="mt-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#0F172A]">
                          {result.plain_summary}
                        </p>
                      </section>

                      {/* Flagged Jargon Pills with Interactive Tooltip/Detail */}
                      <section>
                        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#64748B]">
                          Flagged Jargon (Click a pill to inspect)
                        </h3>
                        {result.matches.length > 0 ? (
                          <>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {result.matches.map((m) => {
                                const isSelected =
                                  activeJargonDetail?.term === m.term;
                                return (
                                  <button
                                    key={m.term}
                                    type="button"
                                    title={m.plain_english}
                                    onClick={() => setSelectedJargonTerm(m.term)}
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                                      isSelected
                                        ? "border-[#0F172A] bg-[#0F172A] text-white shadow-sm"
                                        : m.severity === "urgent"
                                          ? "border-[#1E3A5F] bg-[#1E3A5F]/10 text-[#0F172A] hover:bg-[#1E3A5F]/20"
                                          : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F172A]"
                                    }`}
                                  >
                                    {m.severity === "urgent" ? (
                                      <AlertCircle className="h-3 w-3 shrink-0" />
                                    ) : (
                                      <Info className="h-3 w-3 shrink-0" />
                                    )}
                                    {m.badge_label}
                                  </button>
                                );
                              })}
                            </div>

                            {activeJargonDetail ? (
                              <div className="mt-3 rounded-xl border border-[#CBD5E1] bg-white p-4 shadow-xs">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-sm font-bold capitalize text-[#0F172A]">
                                    {activeJargonDetail.term}
                                  </span>
                                  <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#475569]">
                                    {activeJargonDetail.category}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                                  {activeJargonDetail.plain_english}
                                </p>
                                {isFirm ? (
                                  <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-[11px] text-[#0F172A]">
                                    <span className="text-[#64748B]">
                                      Standard Term:
                                    </span>{" "}
                                    {activeJargonDetail.standard_legal_term}
                                  </div>
                                ) : null}
                              </div>
                            ) : null}
                          </>
                        ) : (
                          <p className="mt-2 text-xs text-[#64748B]">
                            No specific Indian court jargon terms were flagged in this
                            text.
                          </p>
                        )}
                      </section>

                      {/* Key Dates & Suggested Next Steps */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64748B]">
                            Key Dates
                          </p>
                          {result.next_vaidha ? (
                            <div className="mt-2">
                              <p className="text-xl font-bold tracking-tight text-[#0F172A]">
                                {result.next_vaidha.date_text}
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] text-[#1E3A5F]">
                                {result.next_vaidha.days_away !== null
                                  ? result.next_vaidha.days_away > 0
                                    ? `In ${result.next_vaidha.days_away} day(s)`
                                    : result.next_vaidha.days_away === 0
                                      ? "Today"
                                      : `${Math.abs(result.next_vaidha.days_away)} day(s) ago`
                                  : "Detected hearing date"}
                              </p>
                            </div>
                          ) : (
                            <p className="mt-2 text-sm text-[#64748B]">
                              No hearing date detected yet.
                            </p>
                          )}
                        </div>

                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64748B]">
                            Suggested Next Steps
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {result.action_checklist.slice(0, 3).map((step) => (
                              <li
                                key={step}
                                className="flex items-start gap-2 text-xs leading-snug text-[#0F172A]"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick-Action Button Strip Below Output */}
              {result ? (
                <div className="no-print flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F172A]"
                  >
                    {copiedSummary ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <ClipboardCopy className="h-3.5 w-3.5" />
                    )}
                    {copiedSummary
                      ? "Copied Summary"
                      : "Copy Plain-English Summary"}
                  </button>

                  <button
                    type="button"
                    onClick={handleAddDatesToChecklist}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F172A]"
                  >
                    {datesAddedToast ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <CalendarClock className="h-3.5 w-3.5" />
                    )}
                    {datesAddedToast
                      ? "Added to Checklist"
                      : "Add Dates to Checklist"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFlaggedForReview((prev) => !prev)}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                      flaggedForReview
                        ? "border-amber-400 bg-amber-50 text-amber-900"
                        : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0F172A]"
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    {flaggedForReview
                      ? "Flagged for Advocate"
                      : "Flag for Advocate Review"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveView("export")}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1E293B]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Export / Print Brief
                  </button>
                </div>
              ) : null}

              {/* Firm Mode Simulation Outline */}
              {isFirm && result ? (
                <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#1E3A5F]">
                        Firm Mode · Single-Round Courtroom Outline
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-[#0F172A]">
                        Plaintiff vs. Defense vs. Bench Focus
                      </h2>
                    </div>
                    {simLoading ? (
                      <span className="font-mono text-xs text-[#64748B]">
                        Generating outline...
                      </span>
                    ) : null}
                  </div>

                  {simulation ? (
                    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                          Plaintiff / Complainant
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#0F172A]">
                          {simulation.plaintiff.map((p) => (
                            <li key={p}>• {p}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                          Defense / Respondent
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#0F172A]">
                          {simulation.defense.map((p) => (
                            <li key={p}>• {p}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-[#0F172A] bg-[#0F172A] p-4 text-white">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#CBD5E1]">
                          Bench / Judge Focus
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-white/90">
                          {simulation.bench.map((p) => (
                            <li key={p}>• {p}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                </section>
              ) : null}
            </div>
          ) : null}

          {/* VIEW 2: SAMPLE NOTICES */}
          {activeView === "samples" ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {SAMPLE_NOTICES.map((sample) => (
                <div
                  key={sample.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:border-[#0F172A]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A5F]">
                        {sample.category}
                      </span>
                      <span className="font-mono text-[10px] text-[#64748B]">
                        {sample.tag}
                      </span>
                    </div>
                    <h2 className="mt-3 text-base font-bold text-[#0F172A]">
                      {sample.title}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                      {sample.summary}
                    </p>
                    <p className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#475569]">
                      &ldquo;{sample.text}&rdquo;
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoadSample(sample)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1E293B]"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Load into Notice Reader
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {/* VIEW 3: NEXT-DATE CHECKLIST */}
          {activeView === "checklist" ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A]">
                      Preparation Progress
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {completedCount} of {checklist.length} steps completed
                    </p>
                  </div>
                  <span className="font-mono text-2xl font-bold text-[#0F172A]">
                    {progressPct}%
                  </span>
                </div>
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full rounded-full bg-[#0F172A] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <form
                  onSubmit={handleAddCustomTask}
                  className="mb-5 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Add a hearing prep step or document to bring..."
                    className="flex-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!newTaskText.trim()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Step
                  </button>
                </form>

                <ul className="divide-y divide-[#E2E8F0]">
                  {checklist.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 py-3.5"
                    >
                      <label className="flex flex-1 cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() => toggleChecklistItem(item.id)}
                          className="mt-0.5 h-4 w-4 accent-[#0F172A]"
                        />
                        <span
                          className={`text-sm leading-snug ${
                            item.done
                              ? "text-[#94A3B8] line-through"
                              : "text-[#0F172A]"
                          }`}
                        >
                          {item.label}
                        </span>
                      </label>
                      <div className="flex shrink-0 items-center gap-2">
                        {item.source ? (
                          <span className="hidden rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] text-[#64748B] sm:inline">
                            {item.source}
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => deleteChecklistItem(item.id)}
                          aria-label="Remove item"
                          className="rounded p-1 text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          {/* VIEW 4: REVIEW-GATED EXPORT */}
          {activeView === "export" ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
              {!result ? (
                <div className="py-10 text-center">
                  <ShieldCheck className="mx-auto h-10 w-10 text-[#1E3A5F]" />
                  <h2 className="mt-3 text-base font-bold text-[#0F172A]">
                    Analyze a notice first to unlock export
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Run the Notice Reader on a real or sample notice to generate your
                    structured prep brief.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleLoadSample()}
                    className="mt-5 rounded-lg bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1E293B]"
                  >
                    Load Sample &amp; Analyze
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-[#0F172A]">
                      Human-Review Export Gate
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Download and print actions stay locked until you confirm every
                      date, citation, and draft point against official court records.
                    </p>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-sm text-[#0F172A]">
                    <input
                      type="checkbox"
                      checked={reviewConfirmed}
                      onChange={(e) => setReviewConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#0F172A]"
                    />
                    <span>
                      I have reviewed the summary and verified all hearing dates and
                      facts against the official notice before exporting or sharing.
                    </span>
                  </label>

                  <div className="no-print flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#0F172A]"
                    >
                      <ClipboardCopy className="h-4 w-4" />
                      {copiedSummary ? "Copied!" : "Copy Summary"}
                    </button>

                    <button
                      type="button"
                      disabled={!reviewConfirmed}
                      onClick={handleDownloadBrief}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#64748B]"
                    >
                      <Download className="h-4 w-4" />
                      Download Brief (.txt)
                    </button>

                    <button
                      type="button"
                      disabled={!reviewConfirmed}
                      onClick={handlePrintBrief}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#0F172A] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#0F172A] hover:text-white disabled:cursor-not-allowed disabled:border-[#E2E8F0] disabled:text-[#94A3B8]"
                    >
                      <Printer className="h-4 w-4" />
                      Print Brief
                    </button>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#64748B]">
                      Brief Preview
                    </p>
                    <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 font-mono text-xs leading-relaxed text-[#0F172A]">
                      {buildBriefText()}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </main>
      </div>

      {/* Clear Legal Disclaimer Footer */}
      <footer className="mt-auto border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="max-w-4xl leading-relaxed">
            <strong className="font-semibold text-[#0F172A]">
              Legal Disclaimer:
            </strong>{" "}
            ClearChamber provides plain-English notice preparation and workflow
            assistance only—not legal advice. Outputs should be reviewed by a
            qualified advocate before court filing.
          </p>
          <span className="shrink-0 font-mono text-[11px] text-[#64748B]">
            CC · ClearChamber
          </span>
        </div>
      </footer>
    </div>
  );
}
