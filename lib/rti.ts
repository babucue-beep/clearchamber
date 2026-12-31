export type RtiWorkspaceMode = "citizen" | "firm";

export type RtiStatus =
  | "draft"
  | "filed"
  | "replied"
  | "first_appeal"
  | "second_appeal"
  | "closed";

export type RtiUrgency = "standard" | "life_liberty";

export type RtiLanguage = "en" | "ta";

export type RtiDocType =
  | "postal_receipt"
  | "pio_reply"
  | "application_pdf"
  | "appeal_copy"
  | "other";

export interface RtiDocument {
  id: string;
  application_id: string;
  workspace_mode: RtiWorkspaceMode;
  doc_type: RtiDocType;
  file_name: string;
  mime_type?: string;
  file_size_bytes?: number;
  data_url?: string;
  notes?: string;
  uploaded_at: string;
}

export interface RtiAppeal {
  id: string;
  application_id: string;
  workspace_mode: RtiWorkspaceMode;
  appeal_level: "first_appeal" | "second_appeal";
  authority_name: string;
  grounds: string;
  filed_at: string;
  due_at: string;
  status: "pending" | "heard" | "allowed" | "dismissed" | "closed";
}

export interface RtiApplication {
  id: string;
  workspace_mode: RtiWorkspaceMode;
  ref_code: string;
  public_authority: string;
  pio_address: string;
  subject: string;
  applicant_name: string;
  applicant_address: string;
  applicant_contact: string;
  bpl_exempt: boolean;
  fee_reference: string;
  plain_notes: string;
  structured_queries: string[];
  urgency: RtiUrgency;
  status: RtiStatus;
  filed_at: string | null;
  replied_at: string | null;
  pio_due_at: string | null;
  first_appeal_due_at: string | null;
  second_appeal_due_at: string | null;
  language: RtiLanguage;
  created_at: string;
  updated_at: string;
}

export interface RtiStoreState {
  applications: RtiApplication[];
  appeals: RtiAppeal[];
  documents: RtiDocument[];
}

export const RTI_STATUS_META: Record<
  RtiStatus,
  { en: string; ta: string; badgeClass: string; dotClass: string }
> = {
  draft: {
    en: "Draft",
    ta: "வரைவு",
    badgeClass: "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]",
    dotClass: "bg-[#64748B]",
  },
  filed: {
    en: "Filed",
    ta: "தாக்கல்",
    badgeClass: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]",
    dotClass: "bg-[#2563EB]",
  },
  replied: {
    en: "Replied",
    ta: "பதில் வந்தது",
    badgeClass: "border-[#A7F3D0] bg-[#ECFDF3] text-[#027A48]",
    dotClass: "bg-[#059669]",
  },
  first_appeal: {
    en: "First Appeal",
    ta: "முதல் மேல்முறையீடு",
    badgeClass: "border-[#FCD34D] bg-[#FFFAEB] text-[#B54708]",
    dotClass: "bg-[#D97706]",
  },
  second_appeal: {
    en: "Second Appeal",
    ta: "இரண்டாம் மேல்முறையீடு",
    badgeClass: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
    dotClass: "bg-[#DC2626]",
  },
  closed: {
    en: "Closed",
    ta: "முடிந்தது",
    badgeClass: "border-[#CBD5E1] bg-[#F1F5F9] text-[#334155]",
    dotClass: "bg-[#475569]",
  },
};

export const RTI_LABELS = {
  en: {
    title: "RTI Tracker & Drafter",
    subtitle:
      "Right to Information Act, 2005 — plain-language drafting, statutory deadlines, receipts, and appeal tracking.",
    tabTracker: "Tracker",
    tabDrafter: "New RTI Draft",
    storageLocal: "Local Storage Mode (Supabase keys not active)",
    publicAuthority: "Public Authority / Department",
    pioAddress: "PIO Office Address",
    subject: "Subject of Information Request",
    applicantName: "Applicant Full Name",
    applicantAddress: "Postal Address",
    applicantContact: "Phone / Email",
    bplExempt: "Below Poverty Line (BPL) — Fee Exempt u/s 7(5)",
    feeRef: "IPO / Court Fee Stamp / Online Fee Ref (₹10)",
    urgencyLabel: "Statutory Response Window",
    urgencyStandard: "Standard — 30 Days u/s 7(1)",
    urgencyLife: "Urgent (Life / Liberty) — 48 Hours u/s 7(1)",
    notesLabel: "Describe what you need in plain language",
    notesPlaceholder:
      "e.g. I applied for patta transfer on 12/08/2026 in Ambattur Taluk. File number is PT-442. No action taken yet. I want file movement dates, officer handling it, and reason for delay.",
    convertBtn: "Convert to Structured RTI Questions",
    saveDraftBtn: "Save Draft",
    markFiledBtn: "Mark as Filed",
    printPdfBtn: "Print / Save PDF",
    queriesHeading: "Structured RTI Questions (Editable)",
    addQueryBtn: "Add Question",
    deadlinesHeading: "Statutory Deadlines",
    attachHeading: "Documents & Receipts",
    attachPostal: "Postal Receipt",
    attachPio: "PIO Reply",
    appealBtn: "Log Appeal",
    emptyState: "No RTI applications yet in this workspace. Draft your first request to start tracking statutory deadlines.",
  },
  ta: {
    title: "தகவல் அறியும் உரிமை (RTI) கண்காணிப்பு & வரைவு",
    subtitle:
      "தகவல் அறியும் உரிமைச் சட்டம், 2005 — எளிய மொழி வரைவு, சட்ட காலக்கெடுக்கள், அஞ்சல் ரசீதுகள் மற்றும் மேல்முறையீடுகள்.",
    tabTracker: "கண்காணிப்பு",
    tabDrafter: "புதிய RTI வரைவு",
    storageLocal: "உள்ளூர் சேமிப்பு முறை (Supabase விசைகள் இல்லை)",
    publicAuthority: "பொது அதிகாரம் / துறை",
    pioAddress: "பொதுத் தகவல் அலுவலர் (PIO) முகவரி",
    subject: "தகவல் கோரிக்கை பொருள்",
    applicantName: "விண்ணப்பதாரர் முழுப் பெயர்",
    applicantAddress: "அஞ்சல் முகவரி",
    applicantContact: "தொலைபேசி / மின்னஞ்சல்",
    bplExempt: "வறுமைக் கோட்டிற்கு கீழ் (BPL) — கட்டண விலக்கு பிரிவு 7(5)",
    feeRef: "IPO / கட்டண வில்லை / ஆன்லைன் கட்டண எண் (₹10)",
    urgencyLabel: "சட்டப் பூர்வ பதில் காலக்கெடு",
    urgencyStandard: "சாதாரணம் — 30 நாட்கள் பிரிவு 7(1)",
    urgencyLife: "அவசரம் (உயிர் / சுதந்திரம்) — 48 மணிநேரம் பிரிவு 7(1)",
    notesLabel: "வேண்டிய தகவலை எளிய மொழியில் எழுதவும்",
    notesPlaceholder:
      "எ.கா. 12/08/2026 அன்று அம்பத்தூர் வட்டத்தில் பட்டா மாற்றத்திற்கு விண்ணப்பித்தேன். கோப்பு எண் PT-442. இன்னும் நடவடிக்கை இல்லை.",
    convertBtn: "கட்டமைக்கப்பட்ட RTI கேள்விகளாக மாற்றுக",
    saveDraftBtn: "வரைவாக சேமி",
    markFiledBtn: "தாக்கல் எனக் குறி",
    printPdfBtn: "PDF அச்சிடு / சேமி",
    queriesHeading: "கட்டமைக்கப்பட்ட RTI கேள்விகள்",
    addQueryBtn: "கேள்வி சேர்",
    deadlinesHeading: "சட்டக் காலக்கெடுக்கள்",
    attachHeading: "ஆவணங்கள் & ரசீதுகள்",
    attachPostal: "அஞ்சல் ரசீது",
    attachPio: "PIO பதில்",
    appealBtn: "மேல்முறையீடு பதிவு",
    emptyState: "இந்தப் பணியிடத்தில் இன்னும் RTI விண்ணப்பங்கள் இல்லை. புதிய வரைவு உருவாக்கி கண்காணிக்கத் தொடங்குங்கள்.",
  },
} as const;

export function addHours(iso: string, hours: number): string {
  const d = new Date(iso);
  d.setTime(d.getTime() + hours * 3600 * 1000);
  return d.toISOString();
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function computeStatutoryDeadlines(
  filedAtIso: string | null,
  urgency: RtiUrgency,
  repliedAtIso: string | null = null,
) {
  if (!filedAtIso) {
    return {
      pio_due_at: null,
      first_appeal_due_at: null,
      second_appeal_due_at: null,
    };
  }
  const pioDueAt =
    urgency === "life_liberty"
      ? addHours(filedAtIso, 48)
      : addDays(filedAtIso, 30);

  // First Appeal window: 30 days from PIO reply (or from deemed refusal / expiry of PIO deadline)
  const firstAppealBase = repliedAtIso ?? pioDueAt;
  const firstAppealDueAt = addDays(firstAppealBase, 30);

  // Second Appeal window: 90 days from the First Appeal window / order date
  const secondAppealDueAt = addDays(firstAppealDueAt, 90);

  return {
    pio_due_at: pioDueAt,
    first_appeal_due_at: firstAppealDueAt,
    second_appeal_due_at: secondAppealDueAt,
  };
}

export function formatDeadlineRelative(iso: string | null): {
  label: string;
  state: "none" | "ok" | "soon" | "overdue";
} {
  if (!iso) return { label: "Not started", state: "none" };
  const target = new Date(iso).getTime();
  const now = Date.now();
  const diffMs = target - now;
  const diffHours = Math.round(diffMs / (3600 * 1000));
  const diffDays = Math.ceil(diffMs / (86400 * 1000));

  if (diffMs < 0) {
    const pastDays = Math.max(1, Math.abs(Math.floor(diffMs / (86400 * 1000))));
    return { label: `Overdue ${pastDays}d`, state: "overdue" };
  }
  if (diffHours <= 72) {
    return { label: `${Math.max(1, diffHours)}h left`, state: "soon" };
  }
  if (diffDays <= 7) {
    return { label: `${diffDays}d left`, state: "soon" };
  }
  return { label: `${diffDays}d left`, state: "ok" };
}

export function convertNotesToRtiQuestions(
  plainNotes: string,
  subject: string,
  language: RtiLanguage,
): string[] {
  const cleaned = plainNotes.trim();
  const topic = subject.trim() || "the subject matter referenced above";

  // Extract sentences that look like concrete requests or facts
  const sentences = cleaned
    .split(/[\n.!?;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);

  if (language === "ta") {
    const queries: string[] = [
      `தயவுசெய்து "${topic}" தொடர்பான விண்ணப்பம் / கோப்பு பெறப்பட்ட தேதி மற்றும் வழங்கப்பட்ட கோப்பு/ஒப்புகை எண்ணின் சான்றளிக்கப்பட்ட நகலை வழங்கவும்.`,
    ];
    for (const s of sentences.slice(0, 3)) {
      queries.push(
        `"${s}" என்பது தொடர்பாக எடுக்கப்பட்ட நடவடிக்கைகளின் தேதிவாரியான கோப்பு நகர்வு விவரங்களை (File Notings) வழங்கவும்.`,
      );
    }
    queries.push(
      "இக்கோரிக்கையைக் கையாண்ட / தாமதத்திற்குக் காரணமான அலுவலரின் பெயர், பதவி மற்றும் அதிகாரப்பூர்வ தொடர்பு விவரங்களைத் தெரிவிக்கவும்.",
      "தகவல் அறியும் உரிமைச் சட்டம், 2005 பிரிவு 7(6)ன்படி 30 நாட்களுக்குப் பிறகு தாமதம் ஏற்பட்டால் கட்டணமின்றி தகவல் வழங்க வேண்டிய விவரத்தைக் குறிப்பிடவும்.",
    );
    return queries;
  }

  const queries: string[] = [
    `Please provide the certified copy of the inward receipt, registration number, and date of receipt concerning "${topic}".`,
  ];

  for (const s of sentences.slice(0, 3)) {
    const lowered = s.toLowerCase();
    if (
      lowered.includes("delay") ||
      lowered.includes("no action") ||
      lowered.includes("pending") ||
      lowered.includes("not ")
    ) {
      queries.push(
        `Please state the recorded reasons and certified file notings explaining the status noted as: "${s}".`,
      );
    } else if (
      lowered.includes("date") ||
      lowered.includes("movement") ||
      lowered.includes("status") ||
      lowered.includes("applied")
    ) {
      queries.push(
        `Please provide the chronological daily progress / file movement sheet relating to: "${s}".`,
      );
    } else {
      queries.push(
        `Please furnish certified records/orders held by your office regarding: "${s}".`,
      );
    }
  }

  queries.push(
    "Please state the name, designation, and office email/address of the officer(s) currently responsible for taking action on this file.",
    "If the requested records are held by another Public Authority, please transfer this request under Section 6(3) of the RTI Act, 2005 within 5 days and intimate me.",
  );

  return queries;
}

export function generateRtiRefCode(mode: RtiWorkspaceMode): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const tag = mode === "firm" ? "FRM" : "CTZ";
  return `RTI-2026-${tag}-${num}`;
}

const STORAGE_KEY_PREFIX = "clearchamber-rti-v1";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    typeof process !== "undefined" &&
      process.env?.NEXT_PUBLIC_SUPABASE_URL &&
      process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

function getStorageKey(mode: RtiWorkspaceMode): string {
  return `${STORAGE_KEY_PREFIX}-${mode}`;
}

function seedSampleApplications(mode: RtiWorkspaceMode): RtiStoreState {
  const now = new Date().toISOString();
  const filedAt = addDays(now, -12);
  const deadlines = computeStatutoryDeadlines(filedAt, "standard");
  const sampleId = `sample-rti-${mode}-1`;
  return {
    applications: [
      {
        id: sampleId,
        workspace_mode: mode,
        ref_code: mode === "firm" ? "RTI-2026-FRM-1042" : "RTI-2026-CTZ-1042",
        public_authority: "Tahsil Office — Ambattur Taluk, Chennai",
        pio_address: "Public Information Officer, Ambattur Taluk Office, Chennai 600053",
        subject: "Status & File Movement of Patta Transfer Application",
        applicant_name: mode === "firm" ? "Chamber Clerk / Advocate on Record" : "Citizen Applicant",
        applicant_address: "Mogappair, Chennai 600037",
        applicant_contact: "applicant@example.com",
        bpl_exempt: false,
        fee_reference: "IPO #48K-99210 (₹10)",
        plain_notes:
          "Patta transfer application submitted online with survey docs. No update after inspection.",
        structured_queries: [
          "Please provide the certified copy of the inward receipt, registration number, and date of receipt concerning \"Status & File Movement of Patta Transfer Application\".",
          "Please provide the chronological daily progress / file movement sheet relating to this application.",
          "Please state the name and designation of the officer currently handling this file.",
        ],
        urgency: "standard",
        status: "filed",
        filed_at: filedAt,
        replied_at: null,
        ...deadlines,
        language: "en",
        created_at: filedAt,
        updated_at: now,
      },
    ],
    appeals: [],
    documents: [],
  };
}

export function loadRtiStore(mode: RtiWorkspaceMode): RtiStoreState {
  if (typeof window === "undefined") {
    return { applications: [], appeals: [], documents: [] };
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(mode));
    if (!raw) {
      const seeded = seedSampleApplications(mode);
      window.localStorage.setItem(getStorageKey(mode), JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<RtiStoreState>;
    return {
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      appeals: Array.isArray(parsed.appeals) ? parsed.appeals : [],
      documents: Array.isArray(parsed.documents) ? parsed.documents : [],
    };
  } catch {
    return { applications: [], appeals: [], documents: [] };
  }
}

export function saveRtiStore(mode: RtiWorkspaceMode, state: RtiStoreState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(getStorageKey(mode), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function openPrintableRtiPdf(app: RtiApplication): void {
  if (typeof window === "undefined") return;
  const isTa = app.language === "ta";
  const filedDate = app.filed_at
    ? new Date(app.filed_at).toLocaleDateString("en-IN")
    : new Date().toLocaleDateString("en-IN");
  const pioDue = app.pio_due_at
    ? new Date(app.pio_due_at).toLocaleDateString("en-IN")
    : app.urgency === "life_liberty"
      ? "Within 48 hours of receipt"
      : "Within 30 days of receipt";

  const queriesHtml = app.structured_queries
    .map(
      (q, i) =>
        `<li style="margin-bottom:10px;line-height:1.55;"><strong>${i + 1}.</strong> ${escapeHtml(q)}</li>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="${isTa ? "ta" : "en"}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(app.ref_code)} — RTI Application</title>
  <style>
    @page { size: A4; margin: 18mm; }
    body { font-family: Georgia, "Times New Roman", serif; color: #111827; font-size: 13px; line-height: 1.6; max-width: 780px; margin: 0 auto; padding: 20px; }
    .header { border-top: 2px solid #111827; border-bottom: 1px solid #111827; padding: 10px 0; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: baseline; }
    .title { font-size: 18px; font-weight: 700; letter-spacing: 0.02em; }
    .meta { font-family: monospace; font-size: 11px; color: #475569; }
    .box { border: 1px solid #cbd5e1; background: #f8fafc; padding: 10px 14px; border-radius: 6px; margin-bottom: 16px; }
    ol { list-style: none; padding-left: 0; margin: 10px 0 18px; }
    .footer { border-top: 1px solid #cbd5e1; margin-top: 28px; padding-top: 10px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    .sign { margin-top: 36px; display: flex; justify-content: space-between; }
    @media print { button.print-btn { display: none; } }
    .print-btn { background: #1d4ed8; color: #fff; border: 0; padding: 8px 16px; border-radius: 6px; font-size: 12px; cursor: pointer; margin-bottom: 14px; }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  <div class="header">
    <div class="title">${isTa ? "தகவல் அறியும் உரிமைச் சட்டம், 2005 — விண்ணப்பம்" : "APPLICATION UNDER THE RIGHT TO INFORMATION ACT, 2005"}</div>
    <div class="meta">REF: ${escapeHtml(app.ref_code)}</div>
  </div>
  <p><strong>${isTa ? "தேதி" : "Date"}:</strong> ${escapeHtml(filedDate)}</p>
  <p><strong>${isTa ? "பெறுநர்" : "To"}:</strong><br/>
    ${isTa ? "பொதுத் தகவல் அலுவலர் (PIO)" : "The Public Information Officer (PIO)"},<br/>
    ${escapeHtml(app.public_authority)}<br/>
    ${escapeHtml(app.pio_address || "")}
  </p>
  <div class="box">
    <strong>${isTa ? "பொருள்" : "Subject"}:</strong> ${escapeHtml(app.subject)}<br/>
    <strong>${isTa ? "காலக்கெடு" : "Statutory Window"}:</strong> ${app.urgency === "life_liberty" ? "Urgent — 48 Hours u/s 7(1) Proviso (Life / Liberty)" : "Standard — 30 Days u/s 7(1)"} (Due: ${escapeHtml(pioDue)})
  </div>
  <p>${isTa ? "மதிப்பிற்குரிய ஐயா / அம்மா," : "Sir / Madam,"}</p>
  <p>${isTa ? "தகவல் அறியும் உரிமைச் சட்டம், 2005 பிரிவு 6(1)-இன் கீழ் பின்வரும் தகவல்களைச் சான்றளிக்கப்பட்ட நகல்களாக வழங்குமாறு கேட்டுக்கொள்கிறேன்:" : "Under Section 6(1) of the Right to Information Act, 2005, I respectfully request certified copies / written information on the following points:"}</p>
  <ol>${queriesHtml}</ol>
  <p><strong>${isTa ? "விண்ணப்பக் கட்டணம்" : "Application Fee"}:</strong> ${
    app.bpl_exempt
      ? isTa
        ? "வறுமைக் கோட்டிற்கு கீழ் (BPL) — பிரிவு 7(5)-இன் கீழ் கட்டண விலக்கு."
        : "Exempt under Section 7(5) (BPL card holder — copy enclosed)."
      : escapeHtml(app.fee_reference || "₹10 Indian Postal Order / Court Fee Stamp enclosed.")
  }</p>
  <p>${isTa ? "இக்கோரிக்கை உங்கள் அலுவலக அதிகாரத்திற்கு உட்படவில்லை எனில், பிரிவு 6(3)-இன் கீழ் 5 நாட்களுக்குள் சம்பந்தப்பட்ட பொதுத் தகவல் அலுவலருக்கு மாற்றி எனக்குத் தெரிவிக்கவும்." : "If the information sought does not pertain to your office, kindly transfer this application under Section 6(3) of the RTI Act, 2005 within 5 days and intimate me of the transfer."}</p>
  <div class="sign">
    <div>
      <strong>${isTa ? "விண்ணப்பதாரர்" : "Applicant Details"}</strong><br/>
      ${escapeHtml(app.applicant_name)}<br/>
      ${escapeHtml(app.applicant_address || "")}<br/>
      ${escapeHtml(app.applicant_contact || "")}
    </div>
    <div style="text-align:right;margin-top:24px;">
      _________________________<br/>
      ${isTa ? "கையொப்பம்" : "Signature of Applicant"}
    </div>
  </div>
  <div class="footer">
    <span>Drafted with ClearChamber RTI Workflow — assistance only, not legal advice.</span>
    <span>Section 6(1) · RTI Act, 2005</span>
  </div>
</body>
</html>`;

  const w = window.open("", "_blank", "noopener,noreferrer");
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
}
