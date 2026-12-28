"use client";

import * as React from "react";
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  ExternalLink,
  FileSearch,
  FileText,
  Flag,
  Info,
  Languages,
  Loader2,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Plus,
  Printer,
  RotateCcw,
  Scale,
  Search,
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
import {
  CROSSWALK_ENTRIES,
  ECOURTS_URL,
  INDIA_CODE_HOME,
  INDIAN_KANOON_HOME,
  extractIndianLaws,
  type DetectedLawReference,
} from "@/lib/indianLaws";
import {
  DEFAULT_LANGUAGE_CODE,
  getCourtLanguage,
  getUiLabels,
  type CourtLanguage,
} from "@/lib/indianLanguages";
import {
  BCI_RULE_36_NOTICE,
  CHAMBER_DIRECTORY,
  COURT_JURISDICTIONS,
  PRACTICE_AREA_FILTERS,
  detectCourtFromText,
  type ChamberEntry,
  type CourtJurisdiction,
} from "@/lib/chamberDirectory";
import { LanguagePicker } from "@/components/LanguagePicker";
import { FirmAllCodesSearch } from "@/components/FirmAllCodesSearch";
import { FirmBarCouncilDirectory } from "@/components/FirmBarCouncilDirectory";
import {
  BarCouncilRadialMeter,
  CodesBreakdownBar,
  DeadlineTimeline,
  NoticeStagePipeline,
} from "@/components/ProvakilGraphicPanels";
import type { AllCodesFamily } from "@/lib/allCodesSearch";
import {
  ClearChamberCrest,
  ClearChamberLogo,
} from "@/components/ClearChamberCrest";
import { isNativeAndroidApp } from "@/components/LaunchSplash";
import {
  RubberStamp,
  useRegistryTimestamp,
} from "@/components/RubberStamp";

type ViewId = "reader" | "samples" | "checklist" | "laws" | "partners" | "export";

interface SampleNotice {
  id: string;
  docketCode: string;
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

interface TranslationState {
  mode: "translated" | "fallback";
  targetLanguage: string;
  targetCode: string;
  dir: "ltr" | "rtl";
  translatedText?: string;
  message?: string;
  googleTranslateUrl: string;
}

const LANG_STORAGE_KEY = "clearchamber-lang";
const MODE_STORAGE_KEY = "clearchamber-mode";

const SAMPLE_NOTICES: SampleNotice[] = [
  {
    id: "summons",
    docketCode: "DKT-CPC-01",
    category: "Summons",
    title: "Civil Court Summons & Adjournment",
    tag: "CPC Order V",
    summary:
      "Official summons issued to respondent with an adjourned hearing date and filing deadline.",
    text: "Official court summons served on respondent in civil recovery suit. Hearing adjourned to 28/02/2027 (next vaidha). File written statement and sworn affidavit with signed vakalatnama before the next hearing date to avoid an ex parte order.",
  },
  {
    id: "legal-notice",
    docketCode: "DKT-CPA-02",
    category: "Legal Notice",
    title: "Consumer Show Cause & Deficiency Notice",
    tag: "IN-CPA-2019",
    summary:
      "Show cause notice alleging deficiency in service with a counter-affidavit deadline.",
    text: "Show cause notice issued for deficiency in service and unfair trade practice regarding delayed product delivery and refund refusal. Matter listed on 15/01/2027. File counter affidavit with documentary annexures and vakalatnama to avoid ex parte order.",
  },
  {
    id: "court-message",
    docketCode: "DKT-IA-03",
    category: "Court Message",
    title: "eCourts SMS / Interim Stay Listing",
    tag: "Urgent",
    summary:
      "Short court SMS alert for an interlocutory application and caveat petition hearing.",
    text: "Case Alert: Caveat petition u/s 148A CPC recorded. Interlocutory application seeking interim stay order listed on 10/01/2027 (next vaidha). Keep prior notice copies, payment receipts, and affidavit ready for bench verification.",
  },
  {
    id: "hc-quashing",
    docketCode: "DKT-HC-04",
    category: "Legal Notice",
    title: "High Court Quashing & Writ Brief (BNS/BNSS/BSA)",
    tag: "HC / Criminal",
    summary:
      "Tests instant IPC↔BNS, CrPC↔BNSS, IEA↔BSA crosswalks plus Article 226 & CPC authority links.",
    text: "Petition filed u/s 482 CrPC read with Article 226 seeking quashing of FIR registered under Sec 420 IPC and Sec 120B IPC. Electronic WhatsApp exhibits require Sec 65B IEA certificate. Related civil suit pending rejection application under Order 7 Rule 11 CPC. Matter adjourned to 22/01/2027 (next vaidha).",
  },
];

function generateFreshRefId(targetMode: ClearChamberMode): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CC-2026-${targetMode === "b2b_firm" ? "FRM" : "CTZ"}-${num}`;
}

function defaultChecklist(): ChecklistItem[] {
  return [
    {
      id: "init-1",
      label:
        "Verify the notice reference number against official court records (eCourts).",
      done: false,
      source: "Default",
    },
    {
      id: "init-2",
      label:
        "Gather payment receipts, prior emails, and signed acknowledgement copies.",
      done: false,
      source: "Default",
    },
  ];
}

function computeRefId(text: string, mode: ClearChamberMode): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) % 9999;
  }
  const code = String(Math.max(1001, hash)).padStart(4, "0");
  return `CC-2026-${mode === "b2b_firm" ? "FRM" : "CTZ"}-${code}`;
}

export function ClearChamberApp({
  initialMode = "b2c_citizen",
}: {
  initialMode?: ClearChamberMode;
}) {
  const [mode, setMode] = React.useState<ClearChamberMode>(initialMode);
  const [showOnboarding, setShowOnboarding] = React.useState(false);
  const [showCitizenStatutes, setShowCitizenStatutes] = React.useState(false);
  const [activeView, setActiveView] = React.useState<ViewId>("reader");
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const [input, setInput] = React.useState("");
  const [result, setResult] = React.useState<JargonDetectionResult | null>(null);
  const [detectedLaws, setDetectedLaws] = React.useState<DetectedLawReference[]>([]);
  const [refId, setRefId] = React.useState<string>(
    initialMode === "b2b_firm" ? "CC-2026-FRM-DRAFT" : "CC-2026-CTZ-DRAFT",
  );
  const [firmRegistryTab, setFirmRegistryTab] = React.useState<
    "triage" | "codes" | "council"
  >("triage");
  const [extCodeFamily, setExtCodeFamily] = React.useState<
    "ALL" | AllCodesFamily | undefined
  >(undefined);
  const [extCodeQuery, setExtCodeQuery] = React.useState<string | undefined>(
    undefined,
  );
  const [simulation, setSimulation] = React.useState<SimulationOutline | null>(null);
  const [simLoading, setSimLoading] = React.useState(false);
  const [analysisError, setAnalysisError] = React.useState<string | null>(null);
  const [lastUpdatedFlash, setLastUpdatedFlash] = React.useState<string | null>(null);
  const outputPanelRef = React.useRef<HTMLDivElement | null>(null);

  const [langCode, setLangCode] = React.useState<string>(DEFAULT_LANGUAGE_CODE);
  const [logoSparkle, setLogoSparkle] = React.useState(false);
  const [translation, setTranslation] = React.useState<TranslationState | null>(null);
  const [translating, setTranslating] = React.useState(false);
  const [copiedTranslation, setCopiedTranslation] = React.useState(false);

  React.useEffect(() => {
    try {
      if (!isNativeAndroidApp()) {
        setLogoSparkle(true);
      }
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved) {
        setLangCode(getCourtLanguage(saved).code);
      }
      const savedMode = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (savedMode === "b2c_citizen" || savedMode === "b2b_firm") {
        setMode(savedMode);
        setRefId(
          savedMode === "b2b_firm" ? "CC-2026-FRM-DRAFT" : "CC-2026-CTZ-DRAFT",
        );
        setShowOnboarding(false);
      } else {
        setShowOnboarding(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const activeLang = getCourtLanguage(langCode);
  const ui = getUiLabels(activeLang.code);

  const handleSelectLanguage = (lang: CourtLanguage) => {
    setLangCode(lang.code);
    setTranslation(null);
    setCopiedTranslation(false);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang.code);
    } catch {
      // Ignore storage access errors
    }
  };

  const [lawSearch, setLawSearch] = React.useState("");
  const [lawFamilyFilter, setLawFamilyFilter] = React.useState<
    "ALL" | "BNS / IPC" | "BNSS / CrPC" | "BSA / IEA"
  >("ALL");

  const [courtFilter, setCourtFilter] = React.useState<CourtJurisdiction | "ALL">("ALL");
  const [practiceFilter, setPracticeFilter] = React.useState<string>("ALL");
  const [inquiryChamber, setInquiryChamber] = React.useState<ChamberEntry | null>(null);
  const [inquiryName, setInquiryName] = React.useState("");
  const [inquiryContact, setInquiryContact] = React.useState("");
  const [inquiryNote, setInquiryNote] = React.useState("");
  const [copiedInquiry, setCopiedInquiry] = React.useState(false);

  const [selectedJargonTerm, setSelectedJargonTerm] = React.useState<string | null>(null);
  const [flaggedForReview, setFlaggedForReview] = React.useState(false);
  const [reviewConfirmed, setReviewConfirmed] = React.useState(false);
  const [copiedSummary, setCopiedSummary] = React.useState(false);
  const [datesAddedToast, setDatesAddedToast] = React.useState(false);

  const [registryTimestamp, refreshRegistryTimestamp] = useRegistryTimestamp();
  const [workspaceResetKey, setWorkspaceResetKey] = React.useState(0);
  const [modeToast, setModeToast] = React.useState<string | null>(null);
  const modeToastTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (modeToastTimerRef.current) {
        window.clearTimeout(modeToastTimerRef.current);
      }
    };
  }, []);

  const [checklist, setChecklist] = React.useState<ChecklistItem[]>(() =>
    defaultChecklist(),
  );
  const [newTaskText, setNewTaskText] = React.useState("");

  const isFirm = mode === "b2b_firm";

  const completedCount = checklist.filter((i) => i.done).length;
  const progressPct =
    checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  const runAnalysis = React.useCallback(
    async (
      textToAnalyze: string,
      targetMode: ClearChamberMode = mode,
      shouldScroll = false,
    ) => {
      const trimmed = textToAnalyze.trim();
      if (!trimmed) return;

      setAnalysisError(null);
      setSimLoading(true);

      let localResult: JargonDetectionResult | null = null;
      let localLaws: DetectedLawReference[] = [];

      try {
        localResult = detectJargon(trimmed);
        localLaws = extractIndianLaws(trimmed);
        setResult(localResult);
        setDetectedLaws(localLaws);
        setRefId(computeRefId(trimmed, targetMode));
        setSelectedJargonTerm(localResult.matches[0]?.term ?? null);
        setReviewConfirmed(false);
        setDatesAddedToast(false);
        setLastUpdatedFlash(
          `Updated · ${localResult.matches.length} term${localResult.matches.length === 1 ? "" : "s"} · ${localLaws.length} statute${localLaws.length === 1 ? "" : "s"}`,
        );
      } catch (err) {
        setAnalysisError(
          err instanceof Error
            ? `Local analysis error: ${err.message}`
            : "Could not analyze notice locally. Please try shorter text.",
        );
        setSimLoading(false);
        return;
      }

      if (shouldScroll && typeof window !== "undefined") {
        window.setTimeout(() => {
          outputPanelRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 60);
      }

      // Call /api/simulate with a safe 8s timeout; local results are already displayed.
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch("/api/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: trimmed, mode: targetMode }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { simulation?: SimulationOutline };
          if (data.simulation) {
            setSimulation(data.simulation);
          }
        } else {
          setSimulation(null);
          setAnalysisError(
            "Server outline service returned an error; showing verified local analysis.",
          );
        }
      } catch {
        setSimulation(null);
        setAnalysisError(
          "Could not reach /api/simulate; showing verified zero-token local analysis.",
        );
      } finally {
        window.clearTimeout(timeoutId);
        setSimLoading(false);
      }
    },
    [mode],
  );

  const handleAnalyzeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLogoSparkle(false);
    const shouldScroll =
      typeof window !== "undefined" && window.innerWidth < 1280;
    void runAnalysis(input, mode, shouldScroll);
  };

  const handleLoadSample = (sample?: SampleNotice) => {
    setLogoSparkle(false);
    const chosen = sample ?? SAMPLE_NOTICES[1];
    setInput(chosen.text);
    setActiveView("reader");
    setMobileMenuOpen(false);
    const shouldScroll =
      typeof window !== "undefined" && window.innerWidth < 1280;
    void runAnalysis(chosen.text, mode, shouldScroll);
  };

  const handleReset = () => {
    setInput("");
    setResult(null);
    setDetectedLaws([]);
    setTranslation(null);
    setCopiedTranslation(false);
    setAnalysisError(null);
    setLastUpdatedFlash(null);
    setRefId(mode === "b2b_firm" ? "CC-2026-FRM-DRAFT" : "CC-2026-CTZ-DRAFT");
    setSimulation(null);
    setSelectedJargonTerm(null);
    setFlaggedForReview(false);
    setReviewConfirmed(false);
    setCopiedSummary(false);
    setDatesAddedToast(false);
  };

  const handleChooseOnboardingMode = (chosenMode: ClearChamberMode) => {
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, chosenMode);
    } catch {
      // Ignore storage access errors
    }
    setShowOnboarding(false);
    if (chosenMode !== mode) {
      handleSwitchMode(chosenMode);
    } else {
      setRefId(generateFreshRefId(chosenMode));
      refreshRegistryTimestamp();
      setWorkspaceResetKey((prev) => prev + 1);
    }
  };

  const handleSwitchMode = (nextMode: ClearChamberMode) => {
    setLogoSparkle(false);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage access errors
    }
    setShowOnboarding(false);
    setShowCitizenStatutes(false);
    if (nextMode === mode) {
      setActiveView("reader");
      return;
    }

    setMode(nextMode);
    setActiveView("reader");
    setInput("");
    setResult(null);
    setDetectedLaws([]);
    setSimulation(null);
    setSimLoading(false);
    setSelectedJargonTerm(null);
    setFlaggedForReview(false);
    setReviewConfirmed(false);
    setCopiedSummary(false);
    setDatesAddedToast(false);
    setTranslation(null);
    setTranslating(false);
    setCopiedTranslation(false);
    setAnalysisError(null);
    setLastUpdatedFlash(null);
    setNewTaskText("");
    setChecklist(defaultChecklist());
    setRefId(generateFreshRefId(nextMode));
    refreshRegistryTimestamp();
    setWorkspaceResetKey((prev) => prev + 1);

    const toastMsg =
      nextMode === "b2b_firm"
        ? "Switched to Firm Registry — Fresh workspace loaded"
        : "Switched to Citizen Desk — Fresh workspace loaded";
    setModeToast(toastMsg);
    if (modeToastTimerRef.current) {
      window.clearTimeout(modeToastTimerRef.current);
    }
    modeToastTimerRef.current = window.setTimeout(() => {
      setModeToast(null);
    }, 2400);

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const buildBriefText = () => {
    if (!result) return "";
    const lines = [
      `================================================================`,
      `CLEARCHAMBER — LEGAL NOTICE PREPARATION BRIEF`,
      `Docket Ref: ${refId} | Filed: ${registryTimestamp}`,
      `Mode: ${isFirm ? "FIRM MODE (B2B)" : "CITIZEN MODE (PREP)"} | Engine: 0-TOKEN LOCAL`,
      `Status: ${
        reviewConfirmed
          ? "REVIEW CONFIRMED"
          : flaggedForReview
            ? "FLAGGED FOR ADVOCATE REVIEW"
            : "DRAFT — FOR REVIEW"
      }`,
      ...(isFirm ? [`Rule Pack: ${result.pack_id}`] : []),
      `================================================================`,
      "",
      "I. PLAIN-ENGLISH SUMMARY",
      result.plain_summary,
      "",
      "II. FLAGGED COURT TERMINOLOGY",
      ...(result.matches.length > 0
        ? result.matches.map((m) =>
            isFirm
              ? `- ${m.badge_label} | ${m.standard_legal_term} — ${m.plain_english} (${m.citation})`
              : `- ${m.badge_label}: ${m.plain_english}`,
          )
        : ["- No court jargon detected."]),
      "",
      "III. KEY DATES & SUGGESTED NEXT STEPS",
      `Next Vaidha / Hearing Date: ${result.next_vaidha ? result.next_vaidha.date_text : "Not detected"}`,
      ...result.action_checklist.map((step) => `- [ ] ${step}`),
      ...(isFirm && simulation
        ? [
            "",
            "IV. SINGLE-ROUND COURTROOM OUTLINE",
            "Plaintiff / Complainant:",
            ...simulation.plaintiff.map((p) => `- ${p}`),
            "Defense / Respondent:",
            ...simulation.defense.map((p) => `- ${p}`),
            "Bench / Judge Focus:",
            ...simulation.bench.map((p) => `- ${p}`),
          ]
        : []),
      "",
      "----------------------------------------------------------------",
      "LEGAL DISCLAIMER: ClearChamber provides plain-English notice",
      "preparation and workflow assistance only—not legal advice.",
      "Outputs should be reviewed by a qualified advocate before filing.",
    ];
    return lines.join("\n");
  };

  const handleCopySummary = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildBriefText());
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
    link.download = `${refId.toLowerCase()}.txt`;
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
            source: result.next_vaidha?.date_text ?? refId,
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

  const handleTranslateBrief = async () => {
    if (!result) return;
    setTranslating(true);
    setCopiedTranslation(false);
    const sourceText = [
      result.plain_summary,
      ...(result.next_vaidha
        ? [`Next Hearing Date (Vaidha): ${result.next_vaidha.date_text}`]
        : []),
      ...result.action_checklist.map((step) => `- ${step}`),
    ].join("\n");

    const fallbackGoogleUrl = `https://translate.google.com/?sl=auto&tl=${encodeURIComponent(activeLang.googleCode)}&text=${encodeURIComponent(sourceText.slice(0, 4200))}&op=translate`;

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sourceText,
          targetLanguage: activeLang.englishName,
          targetCode: activeLang.code,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as TranslationState;
        setTranslation(data);
      } else {
        setTranslation({
          mode: "fallback",
          targetLanguage: activeLang.englishName,
          targetCode: activeLang.code,
          dir: activeLang.dir,
          message:
            "Translation endpoint returned an error. Use the one-click Google Translate link below instead.",
          googleTranslateUrl: fallbackGoogleUrl,
        });
      }
    } catch {
      setTranslation({
        mode: "fallback",
        targetLanguage: activeLang.englishName,
        targetCode: activeLang.code,
        dir: activeLang.dir,
        message:
          "Could not reach /api/translate. Use the one-click Google Translate link below for instant translation.",
        googleTranslateUrl: fallbackGoogleUrl,
      });
    } finally {
      setTranslating(false);
    }
  };

  const handleCopyTranslation = async () => {
    if (!translation?.translatedText) return;
    try {
      await navigator.clipboard.writeText(translation.translatedText);
      setCopiedTranslation(true);
      window.setTimeout(() => setCopiedTranslation(false), 2000);
    } catch {
      setCopiedTranslation(false);
    }
  };

  const handleOpenCounselForCourt = () => {
    const detected = detectCourtFromText(input);
    setCourtFilter(detected);
    setPracticeFilter("ALL");
    setActiveView("partners");
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleOpenInquiryModal = (chamber: ChamberEntry) => {
    setInquiryChamber(chamber);
    setCopiedInquiry(false);
    setInquiryNote(
      `I have prepared a notice summary (Docket Ref: ${refId}) concerning a matter before the ${chamber.court}. Please share your availability and private fee/engagement terms directly.`,
    );
  };

  const buildInquiryBody = (chamber: ChamberEntry) => {
    return [
      `To: ${chamber.name}`,
      `Jurisdiction: ${chamber.court}`,
      `ClearChamber Notice Docket Ref: ${refId}`,
      "",
      `Dear Counsel,`,
      "",
      inquiryNote.trim() ||
        `I am seeking legal representation regarding a notice before ${chamber.court} and would like to request your availability and private fee/engagement terms.`,
      "",
      `Sender Name: ${inquiryName.trim() || "(Please add your name)"}`,
      `Callback / Email: ${inquiryContact.trim() || "(Please add your phone or email)"}`,
      "",
      "Note: Sent directly by the citizen as a user-initiated inquiry via ClearChamber's factual BCI Rule 36 directory. ClearChamber charges no referral fees or fee-sharing.",
    ].join("\n");
  };

  const handleCopyInquiry = async (chamber: ChamberEntry) => {
    try {
      await navigator.clipboard.writeText(buildInquiryBody(chamber));
      setCopiedInquiry(true);
      window.setTimeout(() => setCopiedInquiry(false), 2000);
    } catch {
      setCopiedInquiry(false);
    }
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
      label: ui.navReader,
      icon: FileSearch,
      active: activeView === "reader",
      onClick: () => {
        setActiveView("reader");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "samples",
      label: ui.navSamples,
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
      label: ui.navChecklist,
      icon: CalendarClock,
      badge: `${completedCount}/${checklist.length}`,
      active: activeView === "checklist",
      onClick: () => {
        setActiveView("checklist");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "laws",
      label: ui.navLaws,
      icon: BookOpen,
      badge: `${CROSSWALK_ENTRIES.length}`,
      active: activeView === "laws",
      onClick: () => {
        setActiveView("laws");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "partners",
      label: "Partner Firms",
      icon: Building2,
      badge: `${CHAMBER_DIRECTORY.length}`,
      active: activeView === "partners",
      onClick: () => {
        setActiveView("partners");
        setMobileMenuOpen(false);
      },
    },
    {
      id: "firm-toggle",
      label: ui.navFirm,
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
      label: ui.navExport,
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

  const statusStampVariant = reviewConfirmed
    ? "confirmed"
    : flaggedForReview
      ? "flagged"
      : "draft";
  const statusStampLabel = reviewConfirmed
    ? "REVIEW CONFIRMED"
    : flaggedForReview
      ? "ADVOCATE REVIEW"
      : "DRAFT — FOR REVIEW";
  const statusStampSub = reviewConfirmed
    ? "VERIFIED BY USER"
    : flaggedForReview
      ? "ACTION REQUIRED"
      : isFirm
        ? "UNREVIEWED BRIEF"
        : "CITIZEN PREP ONLY";

  return (
    <div
      data-mode={isFirm ? "firm" : "citizen"}
      className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#F5F7FA] text-[#111827] transition-colors duration-200"
    >
      {/* Mode-Specific Top Hairline */}
      <div
        className={isFirm ? "cc-ribbon-firm" : "cc-ribbon-citizen"}
        aria-hidden="true"
      />
      {/* Top Bar — Pure Provakil White (#FFFFFF) */}
      <header className="cc-safe-top relative z-20 w-full border-b border-[#E2E8F0] bg-[#FFFFFF] text-[#111827]">
        <div className="flex h-[68px] items-center justify-between gap-2 px-3 sm:h-[70px] sm:gap-3 sm:px-6">
          {/* Left: Sidebar Toggle + Gold-Star Shield Crest */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] transition hover:border-[#2563EB] hover:text-[#2563EB] lg:inline-flex"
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
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] transition hover:border-[#2563EB] hover:text-[#2563EB] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setActiveView("reader")}
              className="min-w-0 flex-1 text-left focus:outline-none"
            >
              <ClearChamberLogo
                size="md"
                subtitle={ui.subtitle}
                sparkle={logoSparkle}
              />
            </button>
          </div>

          {/* Center: Mode Switcher + Local Engine Pill */}
          <div className="hidden items-center gap-3 md:flex">
            <div
              role="group"
              aria-label="Workspace mode"
              className="flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1"
            >
              <button
                type="button"
                onClick={() => handleSwitchMode("b2c_citizen")}
                className={`inline-flex min-h-[32px] items-center justify-center whitespace-nowrap rounded-md px-3.5 py-1 text-xs font-semibold leading-none transition ${
                  !isFirm
                    ? "bg-[#2563EB] text-white"
                    : "text-[#475569] hover:text-[#111827]"
                }`}
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode("b2b_firm")}
                className={`inline-flex min-h-[32px] items-center justify-center whitespace-nowrap rounded-md px-3.5 py-1 text-xs font-semibold leading-none transition ${
                  isFirm
                    ? "bg-[#1D4ED8] text-white"
                    : "text-[#475569] hover:text-[#111827]"
                }`}
              >
                Firm
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#027A48]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#027A48]" />
              0-TOKEN LOCAL
            </span>
          </div>

          {/* Right: Language Registry + Single Load Sample + Reset */}
          <div className="flex shrink-0 items-center gap-2">
            <LanguagePicker
              activeLanguage={activeLang}
              onSelect={handleSelectLanguage}
            />
            <button
              type="button"
              onClick={() => handleLoadSample()}
              className="hidden min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold leading-none text-white transition hover:bg-[#1D4ED8] sm:inline-flex"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.loadSample}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label={ui.clear}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] text-xs font-medium leading-none text-[#475569] transition hover:border-[#2563EB] hover:text-[#2563EB] sm:w-auto sm:px-3"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.clear}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-[1px]"
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col border-r border-[#D8D3C8] bg-[#FFFEF9] p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2DFD7] pb-4">
              <ClearChamberLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D3C8] text-[#475569]"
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
                        ? "bg-[#0F172A] text-[#FFFEF9]"
                        : "text-[#475569] hover:bg-[#F2F0EB] hover:text-[#0F172A]"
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
                            ? "bg-[#B48A3E]/25 text-[#F6E3B4]"
                            : "bg-[#F2F0EB] text-[#475569]"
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

      {/* Main Layout */}
      <div className="flex flex-1">
          {/* Desktop Sidebar — Clean Provakil White */}
        <aside
          className={`hidden shrink-0 flex-col border-r border-[#E2E8F0] bg-[#FFFFFF] transition-all duration-200 lg:flex ${
            sidebarOpen ? "w-64" : "w-[74px]"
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
                  className={`flex items-center rounded-lg px-3 py-2.5 text-sm transition ${
                    sidebarOpen ? "justify-between" : "justify-center"
                  } ${
                    item.active
                      ? "bg-[#EFF4FF] font-semibold text-[#2563EB]"
                      : "font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#111827]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        item.active ? "text-[#2563EB]" : ""
                      }`}
                      aria-hidden="true"
                    />
                    {sidebarOpen ? <span>{item.label}</span> : null}
                  </span>
                  {sidebarOpen && item.badge ? (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        item.active
                          ? "bg-[#2563EB] text-white"
                          : item.id === "firm-toggle" && isFirm
                            ? "bg-[#EFF4FF] text-[#1D4ED8]"
                            : "bg-[#F8FAFC] text-[#475569]"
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
            <div className="m-3 space-y-3">
              <div className="rounded-xl border border-[#E2DFD7] bg-[#F8F6F0] p-3.5">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#0F172A]">
                  <span>Checklist Progress</span>
                  <span className="font-mono text-[#64748B]">{progressPct}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2DFD7]">
                  <div
                    className="h-full rounded-full bg-[#0F172A] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-[#64748B]">
                  {completedCount} of {checklist.length} action items completed.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2DFD7] bg-[#FFFEF9] px-3 py-2.5 text-center">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#64748B]">
                  Active Docket Ref
                </p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#0F172A]">
                  {refId}
                </p>
              </div>
            </div>
          ) : null}
        </aside>

        {/* Main Archival Canvas */}
        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {/* View Title Header + Live Stamps */}
          <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#1E3A5F]">
                  {isFirm
                    ? "Firm Registry · B2B Triage"
                    : "Citizen Desk · Notice Prep"}
                </span>
                <span className="text-[#C9C4B8]">•</span>
                <span className="font-mono text-[10px] font-medium text-[#64748B]">
                  {refId}
                </span>
              </div>
              <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
                {activeView === "reader"
                  ? "Interactive Notice Reader"
                  : activeView === "samples"
                    ? "Sample Notices Library"
                    : activeView === "checklist"
                      ? "Next-Date Action Checklist"
                      : activeView === "laws"
                        ? "Law Reference & Crosswalk"
                        : activeView === "partners"
                          ? "Partner Firms Directory"
                          : "Review-Gated Brief & Export"}
              </h1>
            </div>

            {/* Dynamic Registry Rubber Stamp Cluster */}
            <div className="flex flex-wrap items-center gap-3">
              {isFirm ? (
                <RubberStamp
                  variant="filed"
                  topLabel="REGISTRY"
                  mainLabel="FILED / RECEIVED"
                  subLabel={`REVIEW-GATED · ${registryTimestamp}`}
                  rotation={-3.5}
                />
              ) : (
                <RubberStamp
                  variant="citizen"
                  topLabel="CITIZEN PREP"
                  mainLabel="SELF-HELP BRIEF"
                  subLabel={registryTimestamp}
                  rotation={-3}
                />
              )}
              {result ? (
                <RubberStamp
                  variant={statusStampVariant}
                  mainLabel={statusStampLabel}
                  subLabel={statusStampSub}
                  rotation={3}
                />
              ) : null}
            </div>
          </div>

          {/* Mobile Mode Switcher */}
          <div className="no-print mb-4 flex items-center justify-between md:hidden">
            <div className="flex items-center rounded-lg border border-[#D8D3C8] bg-[#FFFEF9] p-0.5">
              <button
                type="button"
                onClick={() => handleSwitchMode("b2c_citizen")}
                className={`rounded-md px-3 py-1 text-[11px] font-semibold ${
                  !isFirm ? "bg-[#0F172A] text-[#FFFEF9]" : "text-[#475569]"
                }`}
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode("b2b_firm")}
                className={`rounded-md px-3 py-1 text-[11px] font-semibold ${
                  isFirm ? "bg-[#0F172A] text-[#FFFEF9]" : "text-[#475569]"
                }`}
              >
                Firm
              </button>
            </div>
            <span className="font-mono text-[10px] text-[#166534]">
              ● 0-Token Local
            </span>
          </div>

          {/* First-Load Onboarding Selector (shown until a mode is saved in localStorage) */}
          {showOnboarding ? (
            <section
              aria-label="Choose your workspace"
              className="no-print cc-sheet-reset mb-6 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5">
                  <ClearChamberCrest className="h-16 w-16" />
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#64748B]">
                      Welcome to ClearChamber
                    </p>
                    <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#0F172A]">
                      Select your workspace to begin
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleChooseOnboardingMode(mode)}
                  className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B] underline underline-offset-4 hover:text-[#0F172A]"
                >
                  Dismiss
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Card 1: Citizen */}
                <div className="flex flex-col justify-between rounded-xl border-2 border-[#0F5156]/25 bg-[#F7F6F2] p-5 transition hover:border-[#0F5156]">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0F5156]">
                      Citizen Desk · Self-Help
                    </p>
                    <h3 className="mt-1.5 font-serif text-xl font-bold text-[#0F172A]">
                      I received a legal notice
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      Get a plain-English summary, key dates, and find counsel
                      for your court.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChooseOnboardingMode("b2c_citizen")}
                    className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#0F5156] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B3E42]"
                  >
                    Open Citizen Desk
                  </button>
                </div>

                {/* Card 2: Firm / Advocate */}
                <div className="flex flex-col justify-between rounded-sm border-2 border-[#0F172A]/25 bg-[#FFFEF9] p-5 transition hover:border-[#0F172A]">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7C5B1D]">
                      Firm Registry · B2B Triage
                    </p>
                    <h3 className="mt-1.5 font-serif text-xl font-bold text-[#0F172A]">
                      I&apos;m an advocate or chamber
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      Triage notices with BNS/BNSS/BSA crosswalks, India Code
                      links, and review-gated exports.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChooseOnboardingMode("b2b_firm")}
                    className="mt-5 inline-flex items-center justify-center rounded-sm bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-[#FFFEF9] ring-1 ring-[#B48A3E]/60 transition hover:bg-[#1E293B]"
                  >
                    Open Firm Registry
                  </button>
                </div>
              </div>
            </section>
          ) : null}

          {/* Mode Switch Confirmation Toast */}
          {modeToast ? (
            <div
              role="status"
              aria-live="polite"
              className="no-print cc-sheet-reset mb-4 flex items-center justify-between gap-3 rounded-lg border border-[#0F172A]/20 bg-[#0F172A] px-4 py-2.5 text-xs font-medium text-[#FFFEF9] shadow-md"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#DFC17E]" />
                {modeToast}
              </span>
              <span className="font-mono text-[10px] text-[#DFC17E] whitespace-nowrap">
                {refId}
              </span>
            </div>
          ) : null}

          {/* VIEW 1: NOTICE READER (Provakil Operational Workspace) */}
          {activeView === "reader" ? (
            <div key={workspaceResetKey} className="cc-sheet-reset space-y-5">
              {/* 4-Card Interactive KPI Strip */}
              <div className="no-print grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Engine Status
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-[#111827]">
                      0-Token Local
                    </span>
                    <span className="rounded-full bg-[#ECFDF3] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#027A48]">
                      Active
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setExtCodeFamily("ALL");
                    setExtCodeQuery("");
                    setFirmRegistryTab("codes");
                  }}
                  className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-left transition hover:border-[#2563EB]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Indexed Records
                    </p>
                    <span className="font-mono text-xs font-bold text-[#2563EB]">
                      23 Codes
                    </span>
                  </div>
                  <div className="mt-3">
                    <CodesBreakdownBar
                      compact
                      onSelectFamily={(fam) => {
                        setExtCodeFamily(fam);
                        setExtCodeQuery("");
                        setFirmRegistryTab("codes");
                      }}
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFirmRegistryTab("council")}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 text-left transition hover:border-[#2563EB]"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                      BCI &amp; BCTNP
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-[#111827]">
                      Verified Registry
                    </p>
                  </div>
                  <BarCouncilRadialMeter size={42} />
                </button>

                <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Next Action
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-sm font-semibold text-[#111827]">
                      {result?.next_vaidha?.date_text ?? "Awaiting notice"}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        result?.next_vaidha
                          ? "bg-[#FFFAEB] text-[#B54708]"
                          : "bg-[#F8FAFC] text-[#475569]"
                      }`}
                    >
                      {result?.next_vaidha ? "Deadline" : "Ready"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Single-Line Workspace Tabs */}
              <div className="no-scrollbar no-print flex gap-1.5 overflow-x-auto border-b border-[#E2E8F0] pb-2">
                {(
                  [
                    { id: "triage", label: "Triage Workspace" },
                    { id: "codes", label: "All-Codes Search" },
                    { id: "council", label: "Bar Council Registry" },
                  ] as const
                ).map((tab) => {
                  const active = firmRegistryTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFirmRegistryTab(tab.id)}
                      className={`inline-flex min-h-[38px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold leading-none transition ${
                        active
                          ? "bg-[#2563EB] text-white"
                          : "bg-[#FFFFFF] text-[#475569] border border-[#E2E8F0] hover:border-[#2563EB] hover:text-[#2563EB]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {firmRegistryTab === "codes" ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:p-5">
                    <p className="mb-2.5 text-xs font-semibold text-[#111827]">
                      Codes Breakdown (Click a segment to filter)
                    </p>
                    <CodesBreakdownBar
                      onSelectFamily={(fam) => {
                        setExtCodeFamily(fam);
                        setExtCodeQuery("");
                      }}
                    />
                  </div>
                  <FirmAllCodesSearch
                    externalFamily={extCodeFamily}
                    externalQuery={extCodeQuery}
                  />
                </div>
              ) : firmRegistryTab === "council" ? (
                <FirmBarCouncilDirectory />
              ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
                {/* PRIMARY LEFT COLUMN (Pipeline + Input → Output) */}
                <div className="min-w-0 space-y-5">
                  <NoticeStagePipeline
                    hasInput={input.trim().length > 0}
                    hasResult={Boolean(result)}
                    statutesCount={detectedLaws.length}
                    reviewConfirmed={reviewConfirmed}
                    flaggedForReview={flaggedForReview}
                  />

                  <form
                    onSubmit={handleAnalyzeSubmit}
                    className="no-print flex min-w-0 flex-col rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6"
                  >
                    <div className="flex items-baseline justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                      <label
                        htmlFor="cc-notice-input"
                        className="text-base font-semibold text-[#111827]"
                      >
                        Source Notice Text
                      </label>
                      <span className="font-mono text-[11px] text-[#64748B]">
                        {input.length} chars
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                      {isFirm
                        ? "Paste a summons, FIR, writ, or legal notice for zero-token local triage and statute mapping."
                        : "Paste a summons, show cause notice, legal notice, or eCourts SMS alert."}
                    </p>

                    <textarea
                      id="cc-notice-input"
                      value={input}
                      onChange={(e) => {
                        setLogoSparkle(false);
                        setInput(e.target.value);
                      }}
                      rows={7}
                      placeholder="Paste a summons, show cause notice, legal notice, or eCourts SMS alert here..."
                      className="mt-3.5 min-h-[190px] w-full flex-1 resize-y rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#111827] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
                    />

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        {input ? (
                          <button
                            type="button"
                            onClick={handleReset}
                            className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium leading-none text-[#475569] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                          >
                            {ui.clear}
                          </button>
                        ) : (
                          <span className="font-mono text-[10.5px] text-[#64748B]">
                            Use Load Sample in top bar to test
                          </span>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={!input.trim() || simLoading}
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold leading-none text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {simLoading ? (
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <FileSearch className="h-4 w-4" aria-hidden="true" />
                        )}
                        {simLoading
                          ? ui.analyzing
                          : isFirm
                            ? "Triage & Map Statutes"
                            : "Explain My Notice"}
                      </button>
                    </div>

                    {lastUpdatedFlash ? (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#166534]/25 bg-[#166534]/5 px-3 py-2 text-[11px] font-medium text-[#166534]">
                        <span>✓ {lastUpdatedFlash}</span>
                        <button
                          type="button"
                          onClick={() =>
                            outputPanelRef.current?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            })
                          }
                          className="font-mono text-[10px] font-semibold underline underline-offset-2"
                        >
                          View Brief ↓
                        </button>
                      </div>
                    ) : null}

                    {analysisError ? (
                      <p
                        role="alert"
                        className="mt-2.5 rounded-lg border border-[#92400E]/35 bg-[#92400E]/5 px-3 py-2 text-[11px] text-[#92400E]"
                      >
                        {analysisError}
                      </p>
                    ) : null}
                  </form>

                  {/* Notice Triage Brief Output Sheet (flows directly beneath Input in both modes) */}
                  <div
                    ref={outputPanelRef}
                    className={`print-brief-sheet scroll-mt-4 flex min-w-0 flex-col rounded-xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.06)] ${
                      isFirm
                        ? "legal-margin-sheet bg-[#FFFEF9] py-6 pl-7 pr-5 sm:pl-12 sm:pr-6"
                        : "bg-white p-6"
                    }`}
                  >
                  {/* Print-Only Formal Crest Header */}
                  <div className="print-only-header legal-rule-bottom mb-4 hidden items-center justify-between pb-4">
                    <ClearChamberLogo size="md" />
                    <RubberStamp
                      variant="filed"
                      topLabel="REGISTRY"
                      mainLabel="FILED / RECEIVED"
                      subLabel={registryTimestamp}
                      rotation={-3}
                    />
                  </div>

                  {/* Docket Header Strip */}
                  <div className="legal-header-rule mb-5 py-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#475569]">
                      <span>
                        <strong className="text-[#0F172A]">DOC:</strong>{" "}
                        {isFirm ? "FIRM TRIAGE BRIEF" : "NOTICE PREP SHEET"}
                      </span>
                      <span>
                        <strong className="text-[#0F172A]">MODE:</strong>{" "}
                        {isFirm ? "FIRM (B2B)" : "CITIZEN"}
                      </span>
                      <span>
                        <strong className="text-[#0F172A]">LANG:</strong>{" "}
                        {activeLang.code.toUpperCase()} · {activeLang.nativeName}
                      </span>
                      <span>
                        <strong className="text-[#0F172A]">REF:</strong> {refId}
                      </span>
                    </div>
                  </div>

                  {!result ? (
                    <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
                      <ClearChamberCrest className="h-14 w-14 opacity-90" />
                      <h2 className="mt-4 font-serif text-2xl font-bold text-[#0F172A]">
                        Ready for Notice Filing
                      </h2>
                      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#64748B]">
                        Paste any court message, summons, or legal notice on the
                        left (or select a docket sample below) to generate a
                        stamped plain-English brief.
                      </p>
                      <div className="mt-5 flex flex-wrap justify-center gap-2">
                        {SAMPLE_NOTICES.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleLoadSample(s)}
                            className="rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:border-[#0F172A] hover:bg-[#FFFEF9]"
                          >
                            Try {s.category}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Verified Zero-Token Stamp Banner */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="font-serif text-xl font-bold text-[#0F172A]">
                            I. Plain-English Summary
                          </h2>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                            {result.matches.length} legal term
                            {result.matches.length === 1 ? "" : "s"} identified ·{" "}
                            {result.pack_id}
                          </p>
                        </div>

                        <RubberStamp
                          variant="verified"
                          mainLabel="VERIFIED"
                          subLabel="ZERO-TOKEN LOCAL"
                          rotation={-4.5}
                        />
                      </div>

                      <p className="rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] p-4 text-sm leading-relaxed text-[#0F172A]">
                        {result.plain_summary}
                      </p>

                      {/* Integrated Brief Translator */}
                      <div className="no-print space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={translating}
                            onClick={() => void handleTranslateBrief()}
                            className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-[#1E3A5F]/45 bg-[#FFFEF9] px-3.5 py-2 text-center text-xs font-semibold leading-snug text-[#1E3A5F] transition hover:border-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white disabled:opacity-60"
                          >
                            {translating ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Languages className="h-3.5 w-3.5" />
                            )}
                            {translating
                              ? `Translating to ${activeLang.englishName}...`
                              : `Translate Brief → ${activeLang.englishName}`}
                          </button>
                          <span className="font-mono text-[10px] text-[#64748B]">
                            Preserves Sec / Art / Dates verbatim
                          </span>
                        </div>

                        {translation ? (
                          <div className="rounded-xl border border-[#C9C4B8] bg-[#F8F6F0] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DFD7] pb-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F172A]">
                                  {translation.targetCode.toUpperCase()} ·{" "}
                                  {translation.targetLanguage}
                                </span>
                                <span className="rounded-full border border-[#92400E]/40 bg-[#92400E]/10 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#92400E]">
                                  Re-verify with Advocate
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                {translation.translatedText ? (
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyTranslation()}
                                    className="inline-flex items-center gap-1 rounded border border-[#C9C4B8] bg-[#FFFEF9] px-2 py-1 font-mono text-[10px] font-semibold text-[#0F172A] hover:border-[#0F172A]"
                                  >
                                    {copiedTranslation ? (
                                      <Check className="h-3 w-3 text-[#166534]" />
                                    ) : (
                                      <ClipboardCopy className="h-3 w-3" />
                                    )}
                                    {copiedTranslation ? "Copied" : "Copy Translation"}
                                  </button>
                                ) : null}
                                <a
                                  href={translation.googleTranslateUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded border border-[#1E3A5F]/40 bg-[#FFFEF9] px-2 py-1 font-mono text-[10px] font-semibold text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white"
                                >
                                  Google Translate
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            </div>

                            {translation.mode === "translated" &&
                            translation.translatedText ? (
                              <p
                                dir={translation.dir}
                                className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#0F172A]"
                              >
                                {translation.translatedText}
                              </p>
                            ) : (
                              <div className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#475569]">
                                <p>{translation.message}</p>
                                <a
                                  href={translation.googleTranslateUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold text-[#FFFEF9] transition hover:bg-[#1E293B]"
                                >
                                  Translate via Google Translate
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>

                      {/* Flagged Jargon Pills */}
                      <section>
                        <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                          II. Flagged Court Terminology
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                          Select any term below to view its plain-English
                          explanation and citation.
                        </p>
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
                                        ? "border-[#0F172A] bg-[#0F172A] text-[#FFFEF9] shadow-sm"
                                        : m.severity === "urgent"
                                          ? "border-[#991B1B]/45 bg-[#991B1B]/5 text-[#991B1B] hover:bg-[#991B1B]/10"
                                          : "border-[#C9C4B8] bg-[#FFFEF9] text-[#0F172A] hover:border-[#0F172A]"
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
                              <div className="mt-3 rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-serif text-lg font-bold capitalize text-[#0F172A]">
                                    {activeJargonDetail.term}
                                  </span>
                                  <span className="rounded border border-[#D8D3C8] bg-[#FFFEF9] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#475569]">
                                    {activeJargonDetail.category}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                                  {activeJargonDetail.plain_english}
                                </p>
                                {isFirm ? (
                                  <div className="mt-3 rounded border border-[#E2DFD7] bg-[#FFFEF9] px-3 py-2 font-mono text-[11px] text-[#0F172A]">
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
                            No specific Indian court jargon terms were flagged in
                            this text.
                          </p>
                        )}
                      </section>

                      {/* Detected Statutes & Authority Links */}
                      <section className="legal-rule-top pt-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-lg font-bold text-[#0F172A]">
                              III. Detected Statutes &amp; Authority Links
                            </h3>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                              {detectedLaws.length} citation
                              {detectedLaws.length === 1 ? "" : "s"} matched
                            </span>
                          </div>

                          {!isFirm ? (
                            <button
                              type="button"
                              onClick={() =>
                                setShowCitizenStatutes((prev) => !prev)
                              }
                              className="no-print rounded-lg border border-[#0F5156]/40 bg-[#0F5156]/5 px-3 py-1.5 font-mono text-[10.5px] font-semibold text-[#0F5156] transition hover:bg-[#0F5156] hover:text-white"
                            >
                              {showCitizenStatutes
                                ? "Hide Law Sections"
                                : "Show Law Sections"}
                            </button>
                          ) : null}
                        </div>

                        {isFirm || showCitizenStatutes ? (
                          detectedLaws.length > 0 ? (
                            <div className="mt-3 space-y-2.5">
                              {detectedLaws.map((law) => (
                                <div
                                  key={law.id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#D8D3C8] bg-[#F8F6F0] px-3.5 py-2.5"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#FFFEF9]">
                                        {law.sectionLabel}
                                      </span>
                                      {law.equivalentLabel ? (
                                        <span className="rounded border border-[#B48A3E]/55 bg-[#B48A3E]/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#7C5B1D]">
                                          {law.equivalentLabel}
                                        </span>
                                      ) : null}
                                      <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#64748B]">
                                        {law.family}
                                      </span>
                                    </div>
                                    {law.subject ? (
                                      <p className="mt-1 text-xs text-[#475569]">
                                        {law.subject}
                                      </p>
                                    ) : null}
                                  </div>

                                  <div className="no-print flex shrink-0 items-center gap-1.5">
                                    <a
                                      href={law.indiaCodeUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded border border-[#C9C4B8] bg-[#FFFEF9] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0F172A] transition hover:border-[#0F172A]"
                                    >
                                      India Code
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                    <a
                                      href={law.kanoonUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded border border-[#1E3A5F]/40 bg-[#1E3A5F]/5 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#1E3A5F] transition hover:border-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white"
                                    >
                                      Case Law
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] px-3.5 py-2.5 text-xs text-[#64748B]">
                              <span>
                                No explicit Indian statute citations (e.g., Sec
                                420 IPC, Sec 482 CrPC, Art 226) detected yet.
                              </span>
                              <button
                                type="button"
                                onClick={() => setActiveView("laws")}
                                className="no-print font-semibold text-[#1E3A5F] underline underline-offset-4 hover:text-[#0F172A]"
                              >
                                Open Law Reference
                              </button>
                            </div>
                          )
                        ) : (
                          <p className="mt-2 text-xs text-[#64748B]">
                            Kept collapsed for easier reading. Click{" "}
                            <strong className="text-[#0F5156]">
                              Show Law Sections
                            </strong>{" "}
                            to view BNS/BNSS/BSA crosswalks and official links.
                          </p>
                        )}

                        <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#64748B]">
                          Reference links point to official external sources
                          (India Code / eCourts / Indian Kanoon). Always verify
                          verbatim statutory text and current precedent before
                          filing.
                        </p>
                      </section>

                      {/* Key Dates & Suggested Next Steps */}
                      <section className="legal-rule-top grid grid-cols-1 gap-4 pt-5 sm:grid-cols-2">
                        <div className="rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] p-4">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                            Key Hearing Date
                          </p>
                          {result.next_vaidha ? (
                            <div className="mt-2">
                              <p className="font-mono text-2xl font-bold tracking-tight text-[#0F172A]">
                                {result.next_vaidha.date_text}
                              </p>
                              <p className="mt-0.5 font-mono text-[11px] text-[#1E3A8A]">
                                {result.next_vaidha.days_away !== null
                                  ? result.next_vaidha.days_away > 0
                                    ? `IN ${result.next_vaidha.days_away} DAY(S)`
                                    : result.next_vaidha.days_away === 0
                                      ? "TODAY"
                                      : `${Math.abs(result.next_vaidha.days_away)} DAY(S) AGO`
                                  : "DETECTED DATE"}
                              </p>
                            </div>
                          ) : (
                            <p className="mt-2 text-sm text-[#64748B]">
                              No hearing date detected yet.
                            </p>
                          )}
                        </div>

                        <div className="rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] p-4">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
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
                      </section>
                    </div>
                  )}
                  </div>
                </div>

                {/* STICKY RIGHT RAIL — Visual Timeline, Quick-Jump Chips & Checklist */}
                <aside className="no-print min-w-0 space-y-4 lg:sticky lg:top-6">
                  <DeadlineTimeline
                    nextDateText={result?.next_vaidha?.date_text}
                    daysAway={result?.next_vaidha?.days_away}
                    hasResult={Boolean(result)}
                  />

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:p-5">
                    <p className="text-xs font-semibold text-[#111827]">
                      Quick-Jump Sections
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      Instant lookup in All-Codes Search
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {["07R11", "318", "138", "226"].map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setExtCodeFamily("ALL");
                            setExtCodeQuery(code);
                            setFirmRegistryTab("codes");
                          }}
                          className="inline-flex min-h-[34px] items-center justify-center whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-mono text-xs font-semibold text-[#2563EB] transition hover:border-[#2563EB] hover:bg-[#EFF4FF]"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#111827]">
                        Action Checklist
                      </p>
                      <span className="rounded-full bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#475569]">
                        {completedCount}/{checklist.length}
                      </span>
                    </div>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#475569]">
                      {(
                        result?.action_checklist ?? [
                          "Paste your notice or tap Load Sample in the top bar.",
                          "Review the summary and hearing date.",
                          "Confirm facts with a qualified advocate before filing.",
                        ]
                      )
                        .slice(0, 4)
                        .map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#027A48]" />
                            <span>{item}</span>
                          </li>
                        ))}
                    </ul>

                    {!isFirm ? (
                      <button
                        type="button"
                        onClick={handleOpenCounselForCourt}
                        className="mt-4 inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg border border-[#2563EB]/30 bg-[#EFF4FF] px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] transition hover:bg-[#2563EB] hover:text-white"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        Find Counsel for This Court
                      </button>
                    ) : null}
                  </div>
                </aside>
              </div>
              )}

              {/* Quick-Action Strip */}
              {result ? (
                <div className="no-print flex flex-wrap items-center gap-2.5 rounded-xl border border-[#D8D3C8] bg-[#FFFEF9] p-4 shadow-sm">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#C9C4B8] bg-[#FFFEF9] px-3.5 py-2 text-center text-xs font-semibold leading-snug text-[#0F172A] transition hover:border-[#0F172A]"
                  >
                    {copiedSummary ? (
                      <Check className="h-3.5 w-3.5 text-[#166534]" />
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
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#C9C4B8] bg-[#FFFEF9] px-3.5 py-2 text-center text-xs font-semibold leading-snug text-[#0F172A] transition hover:border-[#0F172A]"
                  >
                    {datesAddedToast ? (
                      <Check className="h-3.5 w-3.5 text-[#166534]" />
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
                    className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-center text-xs font-semibold leading-snug transition ${
                      flaggedForReview
                        ? "border-[#92400E]/50 bg-[#92400E]/10 text-[#92400E]"
                        : "border-[#C9C4B8] bg-[#FFFEF9] text-[#0F172A] hover:border-[#0F172A]"
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    {flaggedForReview
                      ? "Flagged for Advocate"
                      : "Flag for Advocate Review"}
                  </button>

                  {!isFirm ? (
                    <button
                      type="button"
                      onClick={handleOpenCounselForCourt}
                      className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#1E3A5F]/45 bg-[#FFFEF9] px-3.5 py-2 text-center text-xs font-semibold leading-snug text-[#1E3A5F] transition hover:border-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white"
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      Find Counsel for This Court
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => setActiveView("export")}
                    className="inline-flex min-h-[40px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0F172A] px-3.5 py-2 text-xs font-semibold leading-none text-[#FFFEF9] transition hover:bg-[#1E293B]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Export / Print Brief
                  </button>
                </div>
              ) : null}

              {/* Firm Mode Simulation Outline */}
              {isFirm && result ? (
                <section className="rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-6 shadow-sm">
                  <div className="legal-rule-bottom flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1E3A5F]">
                        Firm Mode · Single-Round Courtroom Outline
                      </p>
                      <h2 className="mt-0.5 font-serif text-2xl font-bold text-[#0F172A]">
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
                      <div className="rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1E3A5F]">
                          Plaintiff / Complainant
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#0F172A]">
                          {simulation.plaintiff.map((p) => (
                            <li key={p}>• {p}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] p-4">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1E3A5F]">
                          Defense / Respondent
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#0F172A]">
                          {simulation.defense.map((p) => (
                            <li key={p}>• {p}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-[#0F172A] bg-[#0F172A] p-4 text-[#FFFEF9]">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DFC17E]">
                          Bench / Judge Focus
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#FFFEF9]/90">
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

          {/* VIEW 2: SAMPLE NOTICES (Court Filing Sheet Cards) */}
          {activeView === "samples" ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {SAMPLE_NOTICES.map((sample) => (
                <div
                  key={sample.id}
                  className="legal-rule-top flex flex-col justify-between rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-6 shadow-sm transition hover:border-[#0F172A] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-[#E2DFD7] pb-2.5">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1E3A5F]">
                        {sample.docketCode}
                      </span>
                      <span className="rounded border border-[#D8D3C8] bg-[#F8F6F0] px-2 py-0.5 font-mono text-[10px] text-[#475569]">
                        {sample.tag}
                      </span>
                    </div>
                    <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B48A3E]">
                      {sample.category}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold leading-snug text-[#0F172A]">
                      {sample.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                      {sample.summary}
                    </p>
                    <p className="mt-4 rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] p-3 font-mono text-[11px] leading-relaxed text-[#334155]">
                      &ldquo;{sample.text}&rdquo;
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLoadSample(sample)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-[#FFFEF9] transition hover:bg-[#1E293B]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#DFC17E]" aria-hidden="true" />
                    Load into Notice Reader
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {/* VIEW 3: NEXT-DATE CHECKLIST */}
          {activeView === "checklist" ? (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-[#0F172A]">
                      Preparation Progress
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {completedCount} of {checklist.length} action items completed
                    </p>
                  </div>
                  <span className="font-mono text-2xl font-bold text-[#0F172A]">
                    {progressPct}%
                  </span>
                </div>
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#E2DFD7]">
                  <div
                    className="h-full rounded-full bg-[#0F172A] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-6 shadow-sm">
                <form
                  onSubmit={handleAddCustomTask}
                  className="mb-5 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Add a hearing prep step or document to bring..."
                    className="flex-1 rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!newTaskText.trim()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-[#FFFEF9] transition hover:bg-[#1E293B] disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Step
                  </button>
                </form>

                <ul className="divide-y divide-[#E2DFD7]">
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
                          <span className="hidden rounded border border-[#E2DFD7] bg-[#F8F6F0] px-2 py-0.5 font-mono text-[10px] text-[#64748B] sm:inline">
                            {item.source}
                          </span>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => deleteChecklistItem(item.id)}
                          aria-label="Remove item"
                          className="rounded p-1 text-[#94A3B8] transition hover:bg-[#F2F0EB] hover:text-[#0F172A]"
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

          {/* VIEW 4: LAW REFERENCE & BNS/BNSS/BSA CROSSWALK */}
          {activeView === "laws" ? (() => {
            const groupOrder: Array<"BNS / IPC" | "BNSS / CrPC" | "BSA / IEA"> = [
              "BNS / IPC",
              "BNSS / CrPC",
              "BSA / IEA",
            ];
            const parseSecNum = (sec: string) => {
              const m = sec.match(/^\d+/);
              return m ? Number(m[0]) : 9999;
            };
            const qRaw = lawSearch.trim();
            const qLower = qRaw.toLowerCase();
            const qNorm = qLower.replace(/\s+/g, "");
            const isSectionQuery = /^\d+[a-z]?(\(\d+\))?$/i.test(qNorm);
            const escapedQ = qLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const wordRe =
              qLower.length >= 2
                ? new RegExp(`\\b${escapedQ}`, "i")
                : null;

            const filteredLaws = CROSSWALK_ENTRIES.filter((entry) => {
              if (
                lawFamilyFilter !== "ALL" &&
                entry.family !== lawFamilyFilter
              ) {
                return false;
              }
              if (!qRaw) return true;

              if (isSectionQuery) {
                const legacyNorm = entry.legacySection.toLowerCase().replace(/\s+/g, "");
                const newNorm = entry.newSection.toLowerCase().replace(/\s+/g, "");
                const legacyBase = legacyNorm.replace(/\(.*$/, "");
                const newBase = newNorm.replace(/\(.*$/, "");
                return (
                  legacyNorm === qNorm ||
                  newNorm === qNorm ||
                  legacyBase === qNorm ||
                  newBase === qNorm
                );
              }

              if (qLower.length < 2) {
                return false;
              }

              const actMatches =
                entry.legacyAct.toLowerCase() === qLower ||
                entry.newAct.toLowerCase() === qLower ||
                `sec ${entry.legacySection} ${entry.legacyAct}`.toLowerCase() === qLower ||
                `sec ${entry.newSection} ${entry.newAct}`.toLowerCase() === qLower;
              if (actMatches) return true;

              return Boolean(
                wordRe &&
                  (wordRe.test(entry.subject) ||
                    wordRe.test(entry.legacyAct) ||
                    wordRe.test(entry.newAct)),
              );
            }).sort((a, b) => {
              const gDiff =
                groupOrder.indexOf(a.family) - groupOrder.indexOf(b.family);
              if (gDiff !== 0) return gDiff;
              return parseSecNum(a.legacySection) - parseSecNum(b.legacySection);
            });

            const groupedLaws = groupOrder
              .map((family) => ({
                family,
                items: filteredLaws.filter((item) => item.family === family),
              }))
              .filter((g) => g.items.length > 0);

            return (
              <div className="w-full min-w-0 space-y-5">
                {/* Quick Official Court & Bare Act Portal Links */}
                <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
                  <a
                    href={ECOURTS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="legal-rule-top flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-4 shadow-sm transition hover:border-[#0F172A] sm:p-5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E3A8A]">
                        Official Portal
                      </p>
                      <h2 className="mt-1 font-serif text-xl font-bold text-[#0F172A]">
                        eCourts Services
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Case status, cause lists &amp; High Court orders
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#0F172A]" />
                  </a>

                  <a
                    href={INDIA_CODE_HOME}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="legal-rule-top flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-4 shadow-sm transition hover:border-[#0F172A] sm:p-5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#166534]">
                        Bare Acts
                      </p>
                      <h2 className="mt-1 font-serif text-xl font-bold text-[#0F172A]">
                        India Code
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Official Central &amp; State Acts repository
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#0F172A]" />
                  </a>

                  <a
                    href={INDIAN_KANOON_HOME}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="legal-rule-top flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-4 shadow-sm transition hover:border-[#0F172A] sm:p-5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B48A3E]">
                        Precedent Search
                      </p>
                      <h2 className="mt-1 font-serif text-xl font-bold text-[#0F172A]">
                        Indian Kanoon
                      </h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Verify judgments &amp; High Court precedent
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#0F172A]" />
                  </a>
                </div>

                {/* Searchable Crosswalk Card */}
                <div className="w-full min-w-0 rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-4 shadow-sm sm:p-6">
                  <div className="legal-rule-bottom flex flex-wrap items-end justify-between gap-3 pb-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1E3A5F]">
                        Quick Crosswalk · 2023 Criminal Codes
                      </p>
                      <h2 className="mt-0.5 break-words font-serif text-2xl font-bold text-[#0F172A]">
                        BNS ↔ IPC · BNSS ↔ CrPC · BSA ↔ IEA
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(["ALL", "BNS / IPC", "BNSS / CrPC", "BSA / IEA"] as const).map(
                        (fam) => (
                          <button
                            key={fam}
                            type="button"
                            onClick={() => setLawFamilyFilter(fam)}
                            className={`inline-flex min-h-[34px] items-center justify-center whitespace-nowrap rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-semibold leading-none transition ${
                              lawFamilyFilter === fam
                                ? "border-[#0F172A] bg-[#0F172A] text-[#FFFEF9]"
                                : "border-[#D8D3C8] bg-[#F8F6F0] text-[#475569] hover:border-[#0F172A]"
                            }`}
                          >
                            {fam === "ALL" ? "All" : fam}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="relative mt-4">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="text"
                      value={lawSearch}
                      onChange={(e) => setLawSearch(e.target.value)}
                      placeholder="Exact section or keyword (e.g. 420, 482, 65B, bail, cheating)..."
                      className="w-full rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
                    />
                  </div>

                  {groupedLaws.length === 0 ? (
                    <div className="mt-5 rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] px-4 py-8 text-center">
                      <p className="text-sm font-semibold text-[#0F172A]">
                        No matching section found — try 420, 482, or &apos;bail&apos;.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setLawSearch("");
                          setLawFamilyFilter("ALL");
                        }}
                        className="mt-3 inline-flex min-h-[36px] items-center justify-center whitespace-nowrap rounded-md border border-[#C9C4B8] bg-[#FFFEF9] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#0F172A]"
                      >
                        Reset Filter
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-6">
                      {groupedLaws.map(({ family, items }) => (
                        <div key={family} className="w-full min-w-0">
                          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#E2DFD7] pb-1.5">
                            <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#1E3A5F]">
                              {family}
                            </span>
                            <span className="font-mono text-[10px] text-[#64748B]">
                              {items.length}{" "}
                              {items.length === 1 ? "entry" : "entries"}
                            </span>
                          </div>

                          {/* Mobile Card Stack (< md) */}
                          <div className="space-y-2.5 md:hidden">
                            {items.map((entry) => (
                              <div
                                key={entry.id}
                                className="w-full min-w-0 rounded-lg border border-[#D8D3C8] bg-[#F8F6F0] p-3.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-bold">
                                    <span className="text-[#0F172A]">
                                      {entry.legacyAct} {entry.legacySection}
                                    </span>
                                    <span className="text-[#64748B]">→</span>
                                    <span className="text-[#7C5B1D]">
                                      {entry.newAct} {entry.newSection}
                                    </span>
                                  </div>
                                  <span className="rounded border border-[#D8D3C8] bg-[#FFFEF9] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#475569]">
                                    {entry.family}
                                  </span>
                                </div>
                                <p className="mt-1.5 break-words text-xs leading-relaxed text-[#334155]">
                                  {entry.subject}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <a
                                    href={entry.indiaCodeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded border border-[#C9C4B8] bg-[#FFFEF9] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0F172A]"
                                  >
                                    India Code
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                  <a
                                    href={entry.kanoonUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded border border-[#1E3A5F]/40 bg-[#1E3A5F]/5 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#1E3A5F]"
                                  >
                                    Indian Kanoon
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Desktop Table (>= md) */}
                          <div className="hidden md:block">
                            <table className="w-full border-collapse text-left text-xs">
                              <thead>
                                <tr className="border-b border-[#C9C4B8] font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                                  <th className="py-2 pr-4">Legacy Code</th>
                                  <th className="py-2 pr-4">New Law (2023)</th>
                                  <th className="py-2 pr-4">Subject</th>
                                  <th className="py-2 text-right">
                                    Official Sources
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#E2DFD7]">
                                {items.map((entry) => (
                                  <tr
                                    key={entry.id}
                                    className="hover:bg-[#F8F6F0]"
                                  >
                                    <td className="py-2.5 pr-4 font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                                      Sec {entry.legacySection} {entry.legacyAct}
                                    </td>
                                    <td className="py-2.5 pr-4 font-mono font-semibold text-[#7C5B1D] whitespace-nowrap">
                                      ↔ Sec {entry.newSection} {entry.newAct}
                                    </td>
                                    <td className="py-2.5 pr-4 text-[#334155]">
                                      {entry.subject}
                                    </td>
                                    <td className="py-2.5 text-right whitespace-nowrap">
                                      <div className="inline-flex items-center gap-1.5">
                                        <a
                                          href={entry.indiaCodeUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 rounded border border-[#C9C4B8] bg-[#FFFEF9] px-2 py-1 font-mono text-[10px] font-semibold text-[#0F172A] hover:border-[#0F172A]"
                                        >
                                          India Code
                                          <ExternalLink className="h-3 w-3" />
                                        </a>
                                        <a
                                          href={entry.kanoonUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 rounded border border-[#1E3A5F]/40 bg-[#1E3A5F]/5 px-2 py-1 font-mono text-[10px] font-semibold text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white"
                                        >
                                          Indian Kanoon
                                          <ExternalLink className="h-3 w-3" />
                                        </a>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="mt-5 border-t border-[#E2DFD7] pt-3 text-[11px] leading-relaxed text-[#64748B]">
                    Reference links point to official external sources (India Code
                    / eCourts / Indian Kanoon). Always verify verbatim statutory
                    text and current precedent before filing.
                  </p>
                </div>
              </div>
            );
          })() : null}

          {/* VIEW 5: PARTNER FIRMS (BCI RULE 36 FACTUAL DIRECTORY) */}
          {activeView === "partners" ? (
            <div className="space-y-6">
              {/* BCI Rule 36 Compliance Notice */}
              <div className="legal-rule-top rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-4xl">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1E3A5F]">
                      Bar Council of India Rule 36 · Factual Directory
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">
                      {BCI_RULE_36_NOTICE}
                    </p>
                  </div>
                  <span className="shrink-0 rounded border border-[#D8D3C8] bg-[#F8F6F0] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                    Sorted A–Z
                  </span>
                </div>
              </div>

              {/* Court & Practice Area Filters */}
              <div className="rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
                  <div className="md:col-span-5">
                    <label
                      htmlFor="cc-court-filter"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748B]"
                    >
                      Court / Jurisdiction
                    </label>
                    <select
                      id="cc-court-filter"
                      value={courtFilter}
                      onChange={(e) =>
                        setCourtFilter(
                          e.target.value as CourtJurisdiction | "ALL",
                        )
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
                    >
                      <option value="ALL">All Courts &amp; Jurisdictions</option>
                      {COURT_JURISDICTIONS.map((court) => (
                        <option key={court} value={court}>
                          {court}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-7">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">
                      Practice Area
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {PRACTICE_AREA_FILTERS.map((area) => (
                        <button
                          key={area}
                          type="button"
                          onClick={() => setPracticeFilter(area)}
                          className={`rounded-md border px-2.5 py-1 font-mono text-[10.5px] font-semibold transition ${
                            practiceFilter === area
                              ? "border-[#0F172A] bg-[#0F172A] text-[#FFFEF9]"
                              : "border-[#D8D3C8] bg-[#F8F6F0] text-[#475569] hover:border-[#0F172A]"
                          }`}
                        >
                          {area === "ALL" ? "All Areas" : area}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Alphabetical Factual Chamber Cards */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {CHAMBER_DIRECTORY.filter((chamber) => {
                  if (courtFilter !== "ALL" && chamber.court !== courtFilter) {
                    return false;
                  }
                  if (
                    practiceFilter !== "ALL" &&
                    !chamber.practiceAreas.includes(practiceFilter)
                  ) {
                    return false;
                  }
                  return true;
                }).map((chamber) => (
                  <article
                    key={chamber.id}
                    className="legal-rule-top flex flex-col justify-between rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-6 shadow-sm"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E2DFD7] pb-3">
                        <div>
                          <h2 className="font-serif text-xl font-bold text-[#0F172A]">
                            {chamber.name}
                          </h2>
                          <p className="mt-0.5 text-xs font-medium text-[#1E3A5F]">
                            {chamber.court} · {chamber.city}
                          </p>
                        </div>
                        {chamber.clearChamberFirmPartner ? (
                          <span className="shrink-0 rounded border border-[#B48A3E]/60 bg-[#B48A3E]/10 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#7C5B1D]">
                            ClearChamber Firm Mode
                          </span>
                        ) : null}
                      </div>

                      <dl className="mt-4 space-y-2 text-xs">
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                            Enrolment:
                          </dt>
                          <dd className="font-mono font-medium text-[#0F172A]">
                            {chamber.enrolmentNo} · {chamber.barAssociation}
                          </dd>
                        </div>
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                            Qualifications:
                          </dt>
                          <dd className="text-[#334155]">
                            {chamber.qualifications}
                          </dd>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {chamber.practiceAreas.map((area) => (
                            <span
                              key={area}
                              className="rounded border border-[#D8D3C8] bg-[#F8F6F0] px-2 py-0.5 font-mono text-[10px] text-[#334155]"
                            >
                              {area}
                            </span>
                          ))}
                        </div>
                      </dl>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-[#E2DFD7] pt-3 font-mono text-[11px] text-[#475569]">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-[#1E3A5F]" />
                          {chamber.contact.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#1E3A5F]" />
                          {chamber.contact.phone}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenInquiryModal(chamber)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-xs font-semibold text-[#FFFEF9] transition hover:bg-[#1E293B]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#DFC17E]" />
                      Request Engagement Terms
                    </button>
                  </article>
                ))}
              </div>
            </div>
          ) : null}

          {/* VIEW 6: REVIEW-GATED EXPORT / FORMAL A4 BRIEF */}
          {activeView === "export" ? (
            <div className="space-y-6">
              {!result ? (
                <div className="rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-10 text-center shadow-sm">
                  <Scale className="mx-auto h-10 w-10 text-[#1E3A5F]" />
                  <h2 className="mt-3 font-serif text-2xl font-bold text-[#0F172A]">
                    Analyze a notice first to unlock export
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Run the Notice Reader on a real or sample notice to prepare
                    your formal stamped filing brief.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleLoadSample()}
                    className="mt-5 rounded-lg bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-[#FFFEF9] transition hover:bg-[#1E293B]"
                  >
                    Load Sample &amp; Analyze
                  </button>
                </div>
              ) : (
                <>
                  {/* Gate Controls */}
                  <div className="no-print rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-6 shadow-sm">
                    <h2 className="font-serif text-2xl font-bold text-[#0F172A]">
                      Human-Review Export Gate
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B]">
                      Download and print actions remain locked until you confirm
                      every hearing date, citation, and draft point against
                      official court records.
                    </p>

                    <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] p-4 text-sm text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={reviewConfirmed}
                        onChange={(e) => setReviewConfirmed(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#0F172A]"
                      />
                      <span>
                        I have reviewed the summary and verified all hearing dates
                        and facts against the official notice before exporting or
                        printing.
                      </span>
                    </label>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleCopySummary}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#C9C4B8] bg-[#FFFEF9] px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#0F172A]"
                      >
                        <ClipboardCopy className="h-4 w-4" />
                        {copiedSummary ? "Copied!" : "Copy Summary"}
                      </button>

                      <button
                        type="button"
                        disabled={!reviewConfirmed}
                        onClick={handleDownloadBrief}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-[#FFFEF9] transition hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:bg-[#E2DFD7] disabled:text-[#64748B]"
                      >
                        <Download className="h-4 w-4" />
                        Download Brief (.txt)
                      </button>

                      <button
                        type="button"
                        disabled={!reviewConfirmed}
                        onClick={handlePrintBrief}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#0F172A] bg-[#FFFEF9] px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#0F172A] hover:text-[#FFFEF9] disabled:cursor-not-allowed disabled:border-[#E2DFD7] disabled:text-[#94A3B8]"
                      >
                        <Printer className="h-4 w-4" />
                        Print Brief (A4)
                      </button>
                    </div>
                  </div>

                  {/* Formal A4 Filing Brief Preview */}
                  <article className="print-brief-sheet legal-margin-sheet min-w-0 rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] py-6 pl-7 pr-4 shadow-md sm:py-8 sm:pl-14 sm:pr-8">
                    <div className="legal-rule-bottom flex flex-wrap items-center justify-between gap-4 pb-5">
                      <ClearChamberLogo
                        size="lg"
                        subtitle="LEGAL NOTICE PREPARATION BRIEF"
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <RubberStamp
                          variant="filed"
                          topLabel="REGISTRY"
                          mainLabel="FILED / RECEIVED"
                          subLabel={registryTimestamp}
                          rotation={-3}
                        />
                        <RubberStamp
                          variant={statusStampVariant}
                          mainLabel={statusStampLabel}
                          subLabel={statusStampSub}
                          rotation={3.5}
                        />
                      </div>
                    </div>

                    <div className="legal-header-rule my-5 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#475569]">
                      <div className="flex flex-wrap justify-between gap-2">
                        <span>
                          <strong className="text-[#0F172A]">DOCKET REF:</strong>{" "}
                          {refId}
                        </span>
                        <span>
                          <strong className="text-[#0F172A]">MODE:</strong>{" "}
                          {isFirm ? "FIRM (B2B)" : "CITIZEN PREP"}
                        </span>
                        <span>
                          <strong className="text-[#0F172A]">ENGINE:</strong>{" "}
                          0-TOKEN LOCAL
                        </span>
                        <span>
                          <strong className="text-[#0F172A]">PACK:</strong>{" "}
                          {result.pack_id}
                        </span>
                        <span>
                          <strong className="text-[#0F172A]">LANG:</strong>{" "}
                          {activeLang.code.toUpperCase()} · {activeLang.nativeName}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-5 text-sm leading-relaxed text-[#0F172A]">
                      <div>
                        <h3 className="font-serif text-xl font-bold">
                          I. Plain-English Summary
                        </h3>
                        <p className="mt-1.5 text-[#334155]">
                          {result.plain_summary}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-serif text-xl font-bold">
                          II. Flagged Court Terminology
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-xs">
                          {result.matches.length > 0 ? (
                            result.matches.map((m) => (
                              <li
                                key={m.term}
                                className="rounded border border-[#E2DFD7] bg-[#F8F6F0] px-3 py-2"
                              >
                                <strong className="capitalize">{m.term}</strong>{" "}
                                — {m.plain_english}
                                {isFirm ? (
                                  <span className="ml-1 font-mono text-[10.5px] text-[#475569]">
                                    [{m.citation}]
                                  </span>
                                ) : null}
                              </li>
                            ))
                          ) : (
                            <li className="text-[#64748B]">
                              No specific court jargon detected.
                            </li>
                          )}
                        </ul>
                      </div>

                      <div>
                        <h3 className="font-serif text-xl font-bold">
                          III. Key Dates &amp; Action Checklist
                        </h3>
                        <p className="mt-1 font-mono text-xs text-[#1E3A8A]">
                          NEXT VAIDHA / HEARING DATE:{" "}
                          {result.next_vaidha?.date_text ?? "NOT DETECTED"}
                        </p>
                        <ul className="mt-2 space-y-1 text-xs text-[#334155]">
                          {result.action_checklist.map((step) => (
                            <li key={step}>☐ {step}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="legal-rule-top mt-8 flex flex-wrap items-center justify-between gap-2 pt-4 text-[11px] text-[#64748B]">
                      <span>
                        Prepared with ClearChamber — workflow assistance only,
                        not legal advice.
                      </span>
                      <span className="font-mono">{registryTimestamp}</span>
                    </div>
                  </article>
                </>
              )}
            </div>
          ) : null}
        </main>
      </div>

      {/* Direct Engagement Terms Inquiry Modal (User-Initiated, Zero Fee-Splitting) */}
      {inquiryChamber ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Request Engagement Terms"
        >
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => setInquiryChamber(null)}
            className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[1px]"
          />
          <div className="legal-rule-top relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#C9C4B8] bg-[#FFFEF9] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2DFD7] pb-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1E3A5F]">
                  User-Initiated Inquiry · No Referral Fee
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#0F172A]">
                  {inquiryChamber.name}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {inquiryChamber.court} · Ref: {refId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryChamber(null)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D8D3C8] text-[#475569] hover:border-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Your Name
                </label>
                <input
                  type="text"
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1 w-full rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Your Email or Phone
                </label>
                <input
                  type="text"
                  value={inquiryContact}
                  onChange={(e) => setInquiryContact(e.target.value)}
                  placeholder="e.g. name@example.com or +91 ..."
                  className="mt-1 w-full rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] px-3 py-2 text-sm text-[#0F172A] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Message to Chamber
                </label>
                <textarea
                  rows={4}
                  value={inquiryNote}
                  onChange={(e) => setInquiryNote(e.target.value)}
                  className="mt-1 w-full resize-none rounded-lg border border-[#C9C4B8] bg-[#F8F6F0] p-3 text-sm leading-relaxed text-[#0F172A] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
                />
              </div>
              <p className="rounded-lg border border-[#E2DFD7] bg-[#F8F6F0] p-2.5 text-[11px] leading-relaxed text-[#64748B]">
                Fee and engagement terms are agreed privately between you and the
                advocate. Sample chambers use placeholder `.example` addresses for
                demo purposes.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => void handleCopyInquiry(inquiryChamber)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9C4B8] bg-[#FFFEF9] px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#0F172A]"
              >
                {copiedInquiry ? (
                  <Check className="h-3.5 w-3.5 text-[#166534]" />
                ) : (
                  <ClipboardCopy className="h-3.5 w-3.5" />
                )}
                {copiedInquiry ? "Copied Draft" : "Copy Inquiry Email"}
              </button>
              <a
                href={`mailto:${inquiryChamber.contact.email}?subject=${encodeURIComponent(
                  `Engagement Terms Inquiry — ${inquiryChamber.court} (Ref: ${refId})`,
                )}&body=${encodeURIComponent(buildInquiryBody(inquiryChamber))}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-[#FFFEF9] hover:bg-[#1E293B]"
              >
                <Mail className="h-3.5 w-3.5 text-[#DFC17E]" />
                Open Email Draft
              </a>
            </div>
          </div>
        </div>
      ) : null}

      {/* Clear Legal Disclaimer Footer */}
      <footer className="cc-safe-bottom mt-auto w-full border-t border-[#D8D3C8] bg-[#FFFEF9]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="max-w-4xl leading-relaxed">
            <strong className="font-semibold text-[#0F172A]">
              {ui.disclaimerPrefix}
            </strong>{" "}
            {ui.disclaimerBody}
          </p>
          <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#64748B]">
            CC · ClearChamber
          </span>
        </div>
      </footer>
    </div>
  );
}
