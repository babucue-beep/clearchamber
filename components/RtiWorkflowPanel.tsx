"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Gavel,
  Languages,
  Paperclip,
  Plus,
  Printer,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  RTI_LABELS,
  RTI_STATUS_META,
  addDays,
  computeStatutoryDeadlines,
  convertNotesToRtiQuestions,
  formatDeadlineRelative,
  generateRtiRefCode,
  isSupabaseConfigured,
  loadRtiStore,
  openPrintableRtiPdf,
  saveRtiStore,
  type RtiAppeal,
  type RtiApplication,
  type RtiDocType,
  type RtiDocument,
  type RtiLanguage,
  type RtiStatus,
  type RtiStoreState,
  type RtiUrgency,
  type RtiWorkspaceMode,
} from "@/lib/rti";

const ALL_STATUSES: RtiStatus[] = [
  "draft",
  "filed",
  "replied",
  "first_appeal",
  "second_appeal",
  "closed",
];

function deadlineChipClass(state: "none" | "ok" | "soon" | "overdue") {
  if (state === "overdue") return "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]";
  if (state === "soon") return "border-[#FCD34D] bg-[#FFFAEB] text-[#B54708]";
  if (state === "ok") return "border-[#A7F3D0] bg-[#ECFDF3] text-[#027A48]";
  return "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]";
}

function formatShortDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function RtiWorkflowPanel({
  workspaceMode,
}: {
  workspaceMode: RtiWorkspaceMode;
}) {
  const [rtiLang, setRtiLang] = React.useState<RtiLanguage>("en");
  const [subTab, setSubTab] = React.useState<"tracker" | "drafter">("tracker");
  const [statusFilter, setStatusFilter] = React.useState<"all" | RtiStatus>("all");
  const [store, setStore] = React.useState<RtiStoreState>({
    applications: [],
    appeals: [],
    documents: [],
  });
  const [hydrated, setHydrated] = React.useState(false);

  // Drafter form state
  const [publicAuthority, setPublicAuthority] = React.useState("");
  const [pioAddress, setPioAddress] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [applicantName, setApplicantName] = React.useState("");
  const [applicantAddress, setApplicantAddress] = React.useState("");
  const [applicantContact, setApplicantContact] = React.useState("");
  const [bplExempt, setBplExempt] = React.useState(false);
  const [feeReference, setFeeReference] = React.useState("IPO ₹10");
  const [urgency, setUrgency] = React.useState<RtiUrgency>("standard");
  const [plainNotes, setPlainNotes] = React.useState("");
  const [structuredQueries, setStructuredQueries] = React.useState<string[]>([]);
  const [formNotice, setFormNotice] = React.useState<string | null>(null);

  // Appeal inline form state
  const [appealingAppId, setAppealingAppId] = React.useState<string | null>(null);
  const [appealLevel, setAppealLevel] = React.useState<
    "first_appeal" | "second_appeal"
  >("first_appeal");
  const [appealAuthority, setAppealAuthority] = React.useState("");
  const [appealGrounds, setAppealGrounds] = React.useState("");

  const labels = RTI_LABELS[rtiLang];
  const supabaseActive = isSupabaseConfigured();

  React.useEffect(() => {
    setStore(loadRtiStore(workspaceMode));
    setHydrated(true);
  }, [workspaceMode]);

  const persistStore = React.useCallback(
    (next: RtiStoreState) => {
      setStore(next);
      saveRtiStore(workspaceMode, next);
    },
    [workspaceMode],
  );

  const handleConvertNotes = () => {
    if (!plainNotes.trim() && !subject.trim()) {
      setFormNotice(
        rtiLang === "ta"
          ? "தயவுசெய்து பொருள் அல்லது குறிப்புகளை உள்ளிடவும்."
          : "Enter a subject or plain-language notes first.",
      );
      return;
    }
    const generated = convertNotesToRtiQuestions(plainNotes, subject, rtiLang);
    setStructuredQueries(generated);
    setFormNotice(null);
  };

  const handleUpdateQuery = (idx: number, val: string) => {
    setStructuredQueries((prev) => prev.map((q, i) => (i === idx ? val : q)));
  };

  const handleRemoveQuery = (idx: number) => {
    setStructuredQueries((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddQuery = () => {
    setStructuredQueries((prev) => [...prev, ""]);
  };

  const buildApplicationObject = (status: RtiStatus): RtiApplication | null => {
    if (!publicAuthority.trim() || !subject.trim() || !applicantName.trim()) {
      setFormNotice(
        rtiLang === "ta"
          ? "பொது அதிகாரம், பொருள், மற்றும் விண்ணப்பதாரர் பெயர் அவசியம்."
          : "Public Authority, Subject, and Applicant Name are required.",
      );
      return null;
    }

    const queries =
      structuredQueries.map((q) => q.trim()).filter(Boolean).length > 0
        ? structuredQueries.map((q) => q.trim()).filter(Boolean)
        : convertNotesToRtiQuestions(plainNotes, subject, rtiLang);

    const now = new Date().toISOString();
    const filedAt = status === "filed" ? now : null;
    const deadlines = computeStatutoryDeadlines(filedAt, urgency);

    return {
      id: `rti-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      workspace_mode: workspaceMode,
      ref_code: generateRtiRefCode(workspaceMode),
      public_authority: publicAuthority.trim(),
      pio_address: pioAddress.trim(),
      subject: subject.trim(),
      applicant_name: applicantName.trim(),
      applicant_address: applicantAddress.trim(),
      applicant_contact: applicantContact.trim(),
      bpl_exempt: bplExempt,
      fee_reference: bplExempt ? "BPL Exempt u/s 7(5)" : feeReference.trim(),
      plain_notes: plainNotes.trim(),
      structured_queries: queries,
      urgency,
      status,
      filed_at: filedAt,
      replied_at: null,
      ...deadlines,
      language: rtiLang,
      created_at: now,
      updated_at: now,
    };
  };

  const handleSaveApplication = (status: RtiStatus, printAfter = false) => {
    const created = buildApplicationObject(status);
    if (!created) return;
    persistStore({
      ...store,
      applications: [created, ...store.applications],
    });
    if (printAfter) {
      openPrintableRtiPdf(created);
    }
    setPublicAuthority("");
    setPioAddress("");
    setSubject("");
    setPlainNotes("");
    setStructuredQueries([]);
    setFormNotice(null);
    setSubTab("tracker");
    setStatusFilter("all");
  };

  const handleStatusChange = (appId: string, nextStatus: RtiStatus) => {
    const now = new Date().toISOString();
    persistStore({
      ...store,
      applications: store.applications.map((app) => {
        if (app.id !== appId) return app;
        const filedAt =
          nextStatus === "draft" ? null : app.filed_at ?? now;
        const repliedAt =
          nextStatus === "replied" ? app.replied_at ?? now : app.replied_at;
        const deadlines = computeStatutoryDeadlines(
          filedAt,
          app.urgency,
          repliedAt,
        );
        return {
          ...app,
          status: nextStatus,
          filed_at: filedAt,
          replied_at: repliedAt,
          ...deadlines,
          updated_at: now,
        };
      }),
    });
  };

  const handleDeleteApplication = (appId: string) => {
    persistStore({
      applications: store.applications.filter((a) => a.id !== appId),
      appeals: store.appeals.filter((ap) => ap.application_id !== appId),
      documents: store.documents.filter((d) => d.application_id !== appId),
    });
  };

  const handleAttachDocument = (
    appId: string,
    docType: RtiDocType,
    fileList: FileList | null,
  ) => {
    const file = fileList?.[0];
    if (!file) return;
    const docId = `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const baseDoc: RtiDocument = {
      id: docId,
      application_id: appId,
      workspace_mode: workspaceMode,
      doc_type: docType,
      file_name: file.name,
      mime_type: file.type || "application/octet-stream",
      file_size_bytes: file.size,
      uploaded_at: new Date().toISOString(),
    };

    // Only persist small preview URLs under 350 KB to stay safe inside localStorage
    if (file.size <= 350 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        const resultUrl =
          typeof reader.result === "string" ? reader.result : undefined;
        persistStore({
          ...store,
          documents: [{ ...baseDoc, data_url: resultUrl }, ...store.documents],
        });
      };
      reader.readAsDataURL(file);
    } else {
      persistStore({
        ...store,
        documents: [baseDoc, ...store.documents],
      });
    }
  };

  const handleRemoveDocument = (docId: string) => {
    persistStore({
      ...store,
      documents: store.documents.filter((d) => d.id !== docId),
    });
  };

  const handleLogAppeal = (app: RtiApplication) => {
    if (!appealAuthority.trim() || !appealGrounds.trim()) return;
    const now = new Date().toISOString();
    const dueDays = appealLevel === "first_appeal" ? 30 : 90;
    const newAppeal: RtiAppeal = {
      id: `appeal-${Date.now()}`,
      application_id: app.id,
      workspace_mode: workspaceMode,
      appeal_level: appealLevel,
      authority_name: appealAuthority.trim(),
      grounds: appealGrounds.trim(),
      filed_at: now,
      due_at: addDays(now, dueDays),
      status: "pending",
    };

    persistStore({
      ...store,
      appeals: [newAppeal, ...store.appeals],
      applications: store.applications.map((item) =>
        item.id === app.id
          ? { ...item, status: appealLevel, updated_at: now }
          : item,
      ),
    });
    setAppealingAppId(null);
    setAppealAuthority("");
    setAppealGrounds("");
  };

  const filteredApps = store.applications.filter((a) =>
    statusFilter === "all" ? true : a.status === statusFilter,
  );

  const countByStatus = (st: RtiStatus) =>
    store.applications.filter((a) => a.status === st).length;

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF4FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                <Gavel className="h-3 w-3" aria-hidden="true" />
                RTI Act, 2005 · {workspaceMode === "firm" ? "Firm" : "Citizen"}
              </span>
              {!supabaseActive ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FCD34D] bg-[#FFFAEB] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#B54708]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {labels.storageLocal}
                </span>
              ) : null}
            </div>
            <h1 className="mt-2 font-serif text-2xl font-bold text-[#111827] sm:text-3xl">
              {labels.title}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#475569]">
              {labels.subtitle}
            </p>
          </div>

          {/* Language Toggle + Sub-tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRtiLang((prev) => (prev === "en" ? "ta" : "en"))}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#111827] transition hover:border-[#2563EB] hover:text-[#2563EB]"
            >
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              {rtiLang === "en" ? "தமிழ்" : "English"}
            </button>

            <div className="inline-flex rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
              <button
                type="button"
                onClick={() => setSubTab("tracker")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  subTab === "tracker"
                    ? "bg-[#2563EB] text-white"
                    : "text-[#475569] hover:text-[#111827]"
                }`}
              >
                {labels.tabTracker} ({store.applications.length})
              </button>
              <button
                type="button"
                onClick={() => setSubTab("drafter")}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  subTab === "drafter"
                    ? "bg-[#2563EB] text-white"
                    : "text-[#475569] hover:text-[#111827]"
                }`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {labels.tabDrafter}
              </button>
            </div>
          </div>
        </div>

        {/* Statutory SLA Summary Strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              Standard u/s 7(1)
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#111827]">30 Days</p>
          </div>
          <div className="rounded-lg border border-[#FCD34D] bg-[#FFFAEB] px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#B54708]">
              Life / Liberty
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#B54708]">48 Hours</p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              First Appeal
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#111827]">30 Days</p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              Second Appeal
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#111827]">90 Days</p>
          </div>
        </div>
      </div>

      {/* TRACKER VIEW */}
      {subTab === "tracker" ? (
        <div className="space-y-4">
          {/* Status filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                statusFilter === "all"
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : "border-[#CBD5E1] bg-[#FFFFFF] text-[#475569] hover:border-[#2563EB]"
              }`}
            >
              All ({store.applications.length})
            </button>
            {ALL_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "border-[#2563EB] bg-[#EFF4FF] text-[#1D4ED8]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#475569] hover:border-[#CBD5E1]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${RTI_STATUS_META[st].dotClass}`}
                />
                {rtiLang === "ta"
                  ? RTI_STATUS_META[st].ta
                  : RTI_STATUS_META[st].en}{" "}
                ({countByStatus(st)})
              </button>
            ))}
          </div>

          {!hydrated ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-sm text-[#64748B]">
              Loading RTI workspace…
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#FFFFFF] p-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-[#94A3B8]" />
              <p className="mx-auto mt-3 max-w-md text-sm text-[#475569]">
                {labels.emptyState}
              </p>
              <button
                type="button"
                onClick={() => setSubTab("drafter")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
              >
                <Plus className="h-3.5 w-3.5" />
                {labels.tabDrafter}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApps.map((app) => {
                const stMeta = RTI_STATUS_META[app.status];
                const pioRel = formatDeadlineRelative(app.pio_due_at);
                const firstRel = formatDeadlineRelative(app.first_appeal_due_at);
                const secondRel = formatDeadlineRelative(
                  app.second_appeal_due_at,
                );
                const appDocs = store.documents.filter(
                  (d) => d.application_id === app.id,
                );
                const appAppeals = store.appeals.filter(
                  (ap) => ap.application_id === app.id,
                );

                return (
                  <article
                    key={app.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#1D4ED8]">
                            {app.ref_code}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stMeta.badgeClass}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${stMeta.dotClass}`}
                            />
                            {rtiLang === "ta" ? stMeta.ta : stMeta.en}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                              app.urgency === "life_liberty"
                                ? "border-[#FCD34D] bg-[#FFFAEB] text-[#B54708]"
                                : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
                            }`}
                          >
                            {app.urgency === "life_liberty"
                              ? "48h Life/Liberty"
                              : "30d Standard"}
                          </span>
                        </div>
                        <h3 className="mt-2 font-serif text-xl font-bold text-[#111827]">
                          {app.subject}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          {app.public_authority} · Filed:{" "}
                          {formatShortDate(app.filed_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Update RTI status"
                          value={app.status}
                          onChange={(e) =>
                            handleStatusChange(
                              app.id,
                              e.target.value as RtiStatus,
                            )
                          }
                          className="h-8 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-semibold text-[#111827] focus:border-[#2563EB] focus:outline-none"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {rtiLang === "ta"
                                ? RTI_STATUS_META[st].ta
                                : RTI_STATUS_META[st].en}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => openPrintableRtiPdf(app)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#111827] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteApplication(app.id)}
                          aria-label="Delete RTI application"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] transition hover:border-[#FECACA] hover:text-[#B91C1C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Statutory Deadline Badges */}
                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <div
                        className={`rounded-lg border px-3 py-2 text-xs ${deadlineChipClass(pioRel.state)}`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                          <span>
                            PIO Due ({app.urgency === "life_liberty" ? "48h" : "30d"})
                          </span>
                          <span className="font-bold">{pioRel.label}</span>
                        </div>
                        <p className="mt-0.5 font-semibold">
                          {formatShortDate(app.pio_due_at)}
                        </p>
                      </div>
                      <div
                        className={`rounded-lg border px-3 py-2 text-xs ${deadlineChipClass(firstRel.state)}`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                          <span>1st Appeal (30d)</span>
                          <span className="font-bold">{firstRel.label}</span>
                        </div>
                        <p className="mt-0.5 font-semibold">
                          {formatShortDate(app.first_appeal_due_at)}
                        </p>
                      </div>
                      <div
                        className={`rounded-lg border px-3 py-2 text-xs ${deadlineChipClass(secondRel.state)}`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                          <span>2nd Appeal (90d)</span>
                          <span className="font-bold">{secondRel.label}</span>
                        </div>
                        <p className="mt-0.5 font-semibold">
                          {formatShortDate(app.second_appeal_due_at)}
                        </p>
                      </div>
                    </div>

                    {/* Queries Preview */}
                    <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                        {app.structured_queries.length} Structured Questions
                      </p>
                      <ol className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#334155]">
                        {app.structured_queries.slice(0, 3).map((q, idx) => (
                          <li key={idx}>
                            <strong className="text-[#111827]">
                              {idx + 1}.
                            </strong>{" "}
                            {q}
                          </li>
                        ))}
                        {app.structured_queries.length > 3 ? (
                          <li className="font-mono text-[10px] text-[#64748B]">
                            + {app.structured_queries.length - 3} more in PDF draft
                          </li>
                        ) : null}
                      </ol>
                    </div>

                    {/* Document Attachment Slots (Postal Receipt & PIO Reply) */}
                    <div className="mt-4 border-t border-[#E2E8F0] pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                          <Paperclip className="h-3.5 w-3.5" />
                          {labels.attachHeading} ({appDocs.length})
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#111827] transition hover:border-[#2563EB] hover:text-[#2563EB]">
                            <Upload className="h-3 w-3" />
                            {labels.attachPostal}
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              className="hidden"
                              onChange={(e) => {
                                handleAttachDocument(
                                  app.id,
                                  "postal_receipt",
                                  e.target.files,
                                );
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-semibold text-[#111827] transition hover:border-[#2563EB] hover:text-[#2563EB]">
                            <Upload className="h-3 w-3" />
                            {labels.attachPio}
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              className="hidden"
                              onChange={(e) => {
                                handleAttachDocument(
                                  app.id,
                                  "pio_reply",
                                  e.target.files,
                                );
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setAppealingAppId(
                                appealingAppId === app.id ? null : app.id,
                              );
                              setAppealLevel(
                                app.status === "first_appeal"
                                  ? "second_appeal"
                                  : "first_appeal",
                              );
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#FCD34D] bg-[#FFFAEB] px-2.5 py-1 text-[11px] font-semibold text-[#B54708] transition hover:bg-[#FEF3C7]"
                          >
                            <Send className="h-3 w-3" />
                            {labels.appealBtn}
                          </button>
                        </div>
                      </div>

                      {appDocs.length > 0 ? (
                        <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                          {appDocs.map((doc) => (
                            <li
                              key={doc.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-[#111827]">
                                  {doc.file_name}
                                </p>
                                <p className="font-mono text-[10px] uppercase text-[#64748B]">
                                  {doc.doc_type === "postal_receipt"
                                    ? "Postal Receipt"
                                    : doc.doc_type === "pio_reply"
                                      ? "PIO Reply"
                                      : doc.doc_type}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {doc.data_url ? (
                                  <a
                                    href={doc.data_url}
                                    download={doc.file_name}
                                    className="font-mono text-[10px] font-semibold text-[#2563EB] hover:underline"
                                  >
                                    View
                                  </a>
                                ) : null}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDocument(doc.id)}
                                  className="text-[#64748B] hover:text-[#B91C1C]"
                                  aria-label="Remove attachment"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {/* Logged Appeals */}
                      {appAppeals.length > 0 ? (
                        <div className="mt-3 space-y-1.5">
                          {appAppeals.map((ap) => (
                            <div
                              key={ap.id}
                              className="rounded-lg border border-[#FCD34D] bg-[#FFFAEB] px-3 py-2 text-xs text-[#78350F]"
                            >
                              <span className="font-mono text-[10px] font-bold uppercase">
                                {ap.appeal_level === "first_appeal"
                                  ? "First Appeal (FAA)"
                                  : "Second Appeal (IC)"}
                              </span>{" "}
                              — {ap.authority_name} · Due{" "}
                              <strong>{formatShortDate(ap.due_at)}</strong>
                              <p className="mt-0.5 text-[11px] opacity-90">
                                {ap.grounds}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : null}

                      {/* Inline Appeal Logger */}
                      {appealingAppId === app.id ? (
                        <div className="mt-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 space-y-2.5">
                          <div className="grid gap-2 sm:grid-cols-2">
                            <select
                              value={appealLevel}
                              onChange={(e) =>
                                setAppealLevel(
                                  e.target.value as
                                    | "first_appeal"
                                    | "second_appeal",
                                )
                              }
                              className="h-9 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#111827]"
                            >
                              <option value="first_appeal">
                                First Appeal (30-day window)
                              </option>
                              <option value="second_appeal">
                                Second Appeal (90-day window)
                              </option>
                            </select>
                            <input
                              type="text"
                              value={appealAuthority}
                              onChange={(e) => setAppealAuthority(e.target.value)}
                              placeholder="First Appellate Authority / State IC"
                              className="h-9 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#111827]"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={appealGrounds}
                            onChange={(e) => setAppealGrounds(e.target.value)}
                            placeholder="Grounds (e.g. Deemed refusal after 30 days / incomplete reply)"
                            className="w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] p-2.5 text-xs text-[#111827]"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setAppealingAppId(null)}
                              className="rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#475569]"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLogAppeal(app)}
                              className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                            >
                              Save Appeal
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* DRAFTER VIEW */
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs space-y-5">
          {formNotice ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {formNotice}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {labels.publicAuthority} *
              </label>
              <input
                type="text"
                value={publicAuthority}
                onChange={(e) => setPublicAuthority(e.target.value)}
                placeholder="e.g. Greater Chennai Corporation — Zone 7"
                className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {labels.subject} *
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Status of Building Plan Approval #BP-118"
                className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {labels.pioAddress}
              </label>
              <input
                type="text"
                value={pioAddress}
                onChange={(e) => setPioAddress(e.target.value)}
                placeholder="Full postal address of the PIO"
                className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {labels.urgencyLabel}
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as RtiUrgency)}
                className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm font-medium text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              >
                <option value="standard">{labels.urgencyStandard}</option>
                <option value="life_liberty">{labels.urgencyLife}</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {labels.applicantName} *
              </label>
              <input
                type="text"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Full legal name"
                className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {labels.applicantAddress}
              </label>
              <input
                type="text"
                value={applicantAddress}
                onChange={(e) => setApplicantAddress(e.target.value)}
                placeholder="Address for postal reply"
                className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                {labels.applicantContact}
              </label>
              <input
                type="text"
                value={applicantContact}
                onChange={(e) => setApplicantContact(e.target.value)}
                placeholder="Phone or email"
                className="mt-1 h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111827]">
              <input
                type="checkbox"
                checked={bplExempt}
                onChange={(e) => setBplExempt(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#2563EB]"
              />
              {labels.bplExempt}
            </label>
            {!bplExempt ? (
              <input
                type="text"
                value={feeReference}
                onChange={(e) => setFeeReference(e.target.value)}
                placeholder={labels.feeRef}
                className="h-9 flex-1 min-w-[200px] rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#111827]"
              />
            ) : null}
          </div>

          {/* Plain-language notes → Structured RTI Questions */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#111827]">
                {labels.notesLabel}
              </label>
              <button
                type="button"
                onClick={handleConvertNotes}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFF4FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] transition hover:bg-[#DBEAFE]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {labels.convertBtn}
              </button>
            </div>
            <textarea
              rows={4}
              value={plainNotes}
              onChange={(e) => setPlainNotes(e.target.value)}
              placeholder={labels.notesPlaceholder}
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-sm leading-relaxed text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          {/* Editable Structured Questions */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569]">
                {labels.queriesHeading} ({structuredQueries.length})
              </h3>
              <button
                type="button"
                onClick={handleAddQuery}
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-1 text-xs font-semibold text-[#111827] hover:border-[#2563EB]"
              >
                <Plus className="h-3 w-3" />
                {labels.addQueryBtn}
              </button>
            </div>

            {structuredQueries.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
                Click &ldquo;{labels.convertBtn}&rdquo; to turn your plain notes
                into legally structured Section 6(1) questions, or add them manually.
              </p>
            ) : (
              <div className="space-y-2">
                {structuredQueries.map((q, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="mt-2.5 font-mono text-xs font-semibold text-[#64748B]">
                      {idx + 1}.
                    </span>
                    <textarea
                      rows={2}
                      value={q}
                      onChange={(e) => handleUpdateQuery(idx, e.target.value)}
                      className="flex-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-2.5 text-xs leading-relaxed text-[#111827] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveQuery(idx)}
                      className="mt-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:border-[#FECACA] hover:text-[#B91C1C]"
                      aria-label="Remove question"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={() => handleSaveApplication("draft", false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#111827] transition hover:border-[#2563EB]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#64748B]" />
              {labels.saveDraftBtn}
            </button>
            <button
              type="button"
              onClick={() => handleSaveApplication("draft", true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#2563EB] bg-[#EFF4FF] px-4 text-xs font-semibold text-[#1D4ED8] transition hover:bg-[#DBEAFE]"
            >
              <Printer className="h-3.5 w-3.5" />
              {labels.printPdfBtn}
            </button>
            <button
              type="button"
              onClick={() => handleSaveApplication("filed", false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-semibold text-white transition hover:bg-[#1D4ED8]"
            >
              <Send className="h-3.5 w-3.5" />
              {labels.markFiledBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
