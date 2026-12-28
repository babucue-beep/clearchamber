import {
  buildIndiaCodeSearchUrl,
  buildIndianKanoonSearchUrl,
} from "@/lib/indianLaws";

export type AllCodesFamily =
  | "BNS / IPC"
  | "BNSS / CrPC"
  | "BSA / IEA"
  | "Special Acts";

export interface AllCodeRecord {
  id: string;
  family: AllCodesFamily;
  primaryLabel: string;
  equivalentLabel?: string;
  sectionTokens: string[];
  subject: string;
  lastUpdated: string;
  courtTag: string;
  caseSynopsis: string;
  indiaCodeUrl: string;
  kanoonUrl: string;
  keywords: string[];
  aliases?: string[];
}

export const ALL_CODES_FILTERS: Array<"ALL" | AllCodesFamily> = [
  "ALL",
  "BNS / IPC",
  "BNSS / CrPC",
  "BSA / IEA",
  "Special Acts",
];

const LAST_UPDATED_DATE = "28 DEC 2026";

export const ALL_CODES_RECORDS: AllCodeRecord[] = [
  // BNS / IPC
  {
    id: "ac-bns-3-5-ipc-34",
    family: "BNS / IPC",
    primaryLabel: "BNS 3(5)",
    equivalentLabel: "IPC 34",
    sectionTokens: ["3(5)", "3", "34"],
    subject: "Common intention in criminal acts",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Applies where a criminal act is done by several persons in furtherance of a common intention formed prior to the incident. Courts require proof of a shared mind and active participation, not mere passive presence at the scene.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 3 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 34 IPC common intention BNS 3(5)"),
    keywords: ["common intention", "joint liability", "several persons", "ipc 34", "bns 3"],
  },
  {
    id: "ac-bns-61-ipc-120b",
    family: "BNS / IPC",
    primaryLabel: "BNS 61(2)",
    equivalentLabel: "IPC 120B",
    sectionTokens: ["61(2)", "61", "120b", "120"],
    subject: "Criminal conspiracy",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Covers an agreement between two or more persons to commit an illegal act or a legal act by illegal means. Since direct proof of conspiracy is rare, courts evaluate surrounding circumstances and coordinated conduct.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 61 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 120B IPC criminal conspiracy BNS 61"),
    keywords: ["conspiracy", "agreement", "illegal act", "ipc 120b", "bns 61"],
  },
  {
    id: "ac-bns-85-ipc-498a",
    family: "BNS / IPC",
    primaryLabel: "BNS 85",
    equivalentLabel: "IPC 498A",
    sectionTokens: ["85", "498a", "498"],
    subject: "Cruelty by husband or relatives",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Addresses wilful conduct or unlawful dowry demands causing cruelty. Courts caution against omnibus, vague allegations implicating distant relatives and scrutinize specific dates, roles, and corroborative material.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 85 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 498A IPC Section 85 BNS cruelty"),
    keywords: ["cruelty", "dowry", "matrimonial", "harassment", "husband", "498a"],
  },
  {
    id: "ac-bns-103-ipc-302",
    family: "BNS / IPC",
    primaryLabel: "BNS 103",
    equivalentLabel: "IPC 302",
    sectionTokens: ["103", "302"],
    subject: "Punishment for murder",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Prescribes punishment for murder, with capital sentence reserved strictly for the rarest of rare cases after balancing aggravating and mitigating circumstances. Prosecution must prove guilt beyond reasonable doubt.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 103 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 302 IPC Section 103 BNS murder"),
    keywords: ["murder", "homicide", "death penalty", "life imprisonment", "302", "103"],
  },
  {
    id: "ac-bns-109-ipc-307",
    family: "BNS / IPC",
    primaryLabel: "BNS 109",
    equivalentLabel: "IPC 307",
    sectionTokens: ["109", "307"],
    subject: "Attempt to murder",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Focuses on the requisite intention or knowledge coupled with an overt act capable of causing death. The nature of the weapon, seat of injury, and surrounding conduct weigh heavier than injury severity alone.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 109 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 307 IPC attempt to murder BNS 109"),
    keywords: ["attempt", "murder", "intention", "injury", "weapon", "307"],
  },
  {
    id: "ac-bns-316-ipc-406",
    family: "BNS / IPC",
    primaryLabel: "BNS 316(2)",
    equivalentLabel: "IPC 406",
    sectionTokens: ["316(2)", "316", "406"],
    subject: "Criminal breach of trust",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Requires lawful entrustment of property followed by dishonest misappropriation or conversion. Courts routinely distinguish genuine criminal breach of trust from ordinary civil accounting or contractual payment disputes.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 316 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 406 IPC criminal breach of trust BNS 316"),
    keywords: ["breach of trust", "entrustment", "misappropriation", "406", "316"],
  },
  {
    id: "ac-bns-318-ipc-420",
    family: "BNS / IPC",
    primaryLabel: "BNS 318(4)",
    equivalentLabel: "IPC 420",
    sectionTokens: ["318(4)", "318", "420"],
    subject: "Cheating and dishonestly inducing delivery of property",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Dishonest intention must exist at the very inception of the transaction, not merely from a subsequent breach of contract. Frequently cited in High Court quashing petitions to separate civil disputes from criminal cheating.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 318 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 420 IPC cheating inception BNS 318"),
    keywords: ["cheating", "fraud", "deception", "contract", "inception", "420", "318"],
  },
  {
    id: "ac-bns-351-ipc-506",
    family: "BNS / IPC",
    primaryLabel: "BNS 351",
    equivalentLabel: "IPC 506",
    sectionTokens: ["351", "506"],
    subject: "Criminal intimidation",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "High Courts / Statutory Reference",
    caseSynopsis:
      "Applies to threats of injury to person, reputation, or property issued with intent to cause alarm. Empty words or heated exchanges without genuine alarm or intent typically fail to meet the statutory threshold.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 351 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 506 IPC criminal intimidation BNS 351"),
    keywords: ["intimidation", "threat", "alarm", "506", "351"],
  },

  // BNSS / CrPC
  {
    id: "ac-bnss-144-crpc-125",
    family: "BNSS / CrPC",
    primaryLabel: "BNSS 144",
    equivalentLabel: "CrPC 125",
    sectionTokens: ["144", "125"],
    subject: "Maintenance of wives, children and parents",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Provides a summary, welfare-oriented remedy to prevent destitution. Courts rely on standardized income and asset disclosure affidavits to assess quantum and avoid overlapping maintenance awards.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 144 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 125 CrPC maintenance BNSS 144"),
    keywords: ["maintenance", "wife", "parents", "children", "alimony", "125", "144"],
  },
  {
    id: "ac-bnss-173-crpc-154",
    family: "BNSS / CrPC",
    primaryLabel: "BNSS 173",
    equivalentLabel: "CrPC 154",
    sectionTokens: ["173", "154"],
    subject: "First Information Report (Zero FIR / e-FIR)",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Mandates registration of an FIR when information discloses a cognizable offence. BNSS 173 expressly recognizes Zero FIR and electronic filing (e-FIR) subject to timely signature verification.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 173 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 154 CrPC FIR BNSS 173 Zero FIR"),
    keywords: ["fir", "zero fir", "efir", "cognizable", "police report", "154", "173"],
  },
  {
    id: "ac-bnss-175-3-crpc-156-3",
    family: "BNSS / CrPC",
    primaryLabel: "BNSS 175(3)",
    equivalentLabel: "CrPC 156(3)",
    sectionTokens: ["175(3)", "175", "156(3)", "156"],
    subject: "Magistrate order for police investigation",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Empowers a Magistrate to direct registration and investigation of a cognizable offence after verifying prior compliance with senior police approach and supporting affidavit requirements.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 175 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 156(3) CrPC affidavit BNSS 175(3)"),
    keywords: ["magistrate", "investigation", "police direction", "156", "175"],
  },
  {
    id: "ac-bnss-482-crpc-438",
    family: "BNSS / CrPC",
    primaryLabel: "BNSS 482",
    equivalentLabel: "CrPC 438",
    sectionTokens: ["482", "438"],
    subject: "Anticipatory bail (pre-arrest protection)",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Allows High Courts and Sessions Courts to grant pre-arrest bail considering gravity of accusation, antecedents, flight risk, and likelihood of witness tampering. Protection is not automatically capped to a fixed period.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 482 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 438 CrPC anticipatory bail BNSS 482"),
    keywords: ["anticipatory bail", "pre-arrest", "bail", "arrest", "438", "482"],
  },
  {
    id: "ac-bnss-483-crpc-439",
    family: "BNSS / CrPC",
    primaryLabel: "BNSS 483",
    equivalentLabel: "CrPC 439",
    sectionTokens: ["483", "439"],
    subject: "Regular bail powers of High Court / Sessions Court",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Governs post-arrest regular bail and conditions imposed to secure trial attendance. Courts weigh period of custody, stage of investigation, parity with co-accused, and seriousness of the offence.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 483 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 439 CrPC regular bail BNSS 483"),
    keywords: ["regular bail", "bail", "custody", "sessions court", "439", "483"],
  },
  {
    id: "ac-bnss-528-crpc-482",
    family: "BNSS / CrPC",
    primaryLabel: "BNSS 528",
    equivalentLabel: "CrPC 482",
    sectionTokens: ["528", "482"],
    subject: "Inherent powers of High Court (quashing FIR / proceedings)",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Preserves the High Court's inherent power to prevent abuse of process and secure the ends of justice, including quashing FIRs where allegations taken at face value disclose no offence or are manifestly mala fide.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 528 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 482 CrPC quashing BNSS 528"),
    keywords: ["quashing", "inherent powers", "abuse of process", "fir", "high court", "528"],
  },

  // BSA / IEA
  {
    id: "ac-bsa-39-iea-45",
    family: "BSA / IEA",
    primaryLabel: "BSA 39",
    equivalentLabel: "IEA 45",
    sectionTokens: ["39", "45"],
    subject: "Opinions of experts (handwriting, forensics, medical)",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Statutory Reference",
    caseSynopsis:
      "Renders opinions of specially skilled persons relevant on scientific, medical, handwriting, or digital-forensics issues. Expert testimony is advisory and weighed alongside substantive evidence on record.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 39 Bharatiya Sakshya Adhiniyam 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 45 Evidence Act expert opinion BSA 39"),
    keywords: ["expert", "forensic", "handwriting", "medical", "evidence", "45", "39"],
  },
  {
    id: "ac-bsa-63-iea-65b",
    family: "BSA / IEA",
    primaryLabel: "BSA 63",
    equivalentLabel: "IEA 65B",
    sectionTokens: ["63", "65b", "65"],
    subject: "Admissibility of electronic records & certificate",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Governs admissibility of secondary electronic evidence (WhatsApp chats, emails, CCTV, call logs). A compliant Section 63 BSA / 65B IEA certificate is required unless the original device itself is produced.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 63 Bharatiya Sakshya Adhiniyam 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 65B Evidence Act electronic record BSA 63"),
    keywords: ["electronic", "certificate", "whatsapp", "cctv", "email", "evidence", "65b", "63"],
  },
  {
    id: "ac-bsa-118-iea-113b",
    family: "BSA / IEA",
    primaryLabel: "BSA 118",
    equivalentLabel: "IEA 113B",
    sectionTokens: ["118", "113b", "113"],
    subject: "Presumption as to dowry death",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Triggers a rebuttable statutory presumption once prosecution establishes death within seven years of marriage coupled with cruelty or harassment for dowry 'soon before her death'.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 118 Bharatiya Sakshya Adhiniyam 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 113B Evidence Act dowry death BSA 118"),
    keywords: ["dowry", "presumption", "evidence", "113b", "118"],
  },

  // Special Acts / CPC / Constitution
  {
    id: "ac-ni-138",
    family: "Special Acts",
    primaryLabel: "NI Act Sec 138",
    equivalentLabel: "Cheque Dishonour",
    sectionTokens: ["138"],
    subject: "Dishonour of cheque for insufficiency of funds",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Creates statutory liability when a cheque issued toward a legally enforceable debt bounces and remains unpaid 15 days after receipt of a valid 30-day statutory demand notice.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 138 Negotiable Instruments Act 1881"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 138 NI Act cheque dishonour notice"),
    keywords: ["cheque", "bounce", "dishonour", "ni act", "demand notice", "138"],
  },
  {
    id: "ac-cpc-o7r11",
    family: "Special Acts",
    primaryLabel: "CPC Order 7 Rule 11",
    equivalentLabel: "Rejection of Plaint",
    sectionTokens: ["7", "11", "o7r11", "07r11"],
    subject: "Rejection of plaint at threshold",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Allows threshold rejection where a plaint fails to disclose a cause of action or is barred by law/limitation. Only averments in the plaint and accompanying documents—not the written statement—are examined.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Order 7 Rule 11 Code of Civil Procedure"),
    kanoonUrl: buildIndianKanoonSearchUrl("Order 7 Rule 11 CPC rejection of plaint"),
    keywords: ["cpc", "plaint", "rejection", "limitation", "cause of action", "order 7", "rule 11"],
    aliases: ["o7r11", "07r11", "order7rule11", "order7r11", "7rule11", "7r11", "o7", "07"],
  },
  {
    id: "ac-cpc-o39r1-2",
    family: "Special Acts",
    primaryLabel: "CPC Order 39 Rules 1–2",
    equivalentLabel: "Interim Injunction",
    sectionTokens: ["39", "order39", "o39", "039"],
    subject: "Temporary injunctions and interlocutory orders",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Statutory Reference",
    caseSynopsis:
      "Governed by the settled three-factor test: prima facie case, balance of convenience, and irreparable injury not compensable in money. Ex parte interim orders require recorded reasons.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Order 39 Rule 1 2 Code of Civil Procedure"),
    kanoonUrl: buildIndianKanoonSearchUrl("Order 39 Rule 1 2 CPC temporary injunction"),
    keywords: ["cpc", "injunction", "stay", "interim", "balance of convenience", "order 39"],
    aliases: ["o39", "039", "o39r1", "039r1", "o39r12", "039r12", "order39", "order39rule1", "order39rules12", "39r12"],
  },
  {
    id: "ac-sarfaesi-13",
    family: "Special Acts",
    primaryLabel: "SARFAESI Sec 13(2) & 13(4)",
    equivalentLabel: "NPA Enforcement",
    sectionTokens: ["13(2)", "13(4)", "13"],
    subject: "Enforcement of security interest without court intervention",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Authorizes secured creditors to issue a 60-day demand notice for NPA accounts and take symbolic/physical possession on non-payment, subject to borrower objections under Sec 13(3A) and DRT remedy under Sec 17.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 13 SARFAESI Act 2002"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 13(2) 13(4) SARFAESI Act"),
    keywords: ["sarfaesi", "npa", "secured creditor", "bank", "possession", "drt", "13"],
  },
  {
    id: "ac-arb-34",
    family: "Special Acts",
    primaryLabel: "Arbitration Act Sec 34",
    equivalentLabel: "Setting Aside Award",
    sectionTokens: ["34"],
    subject: "Application to set aside arbitral award",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Supreme Court of India",
    caseSynopsis:
      "Permits challenge to an arbitral award on narrow statutory grounds such as incapacity, invalid agreement, lack of notice, public policy, or patent illegality—courts do not re-appreciate evidence as in a regular appeal.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 34 Arbitration and Conciliation Act 1996"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 34 Arbitration Act patent illegality"),
    keywords: ["arbitration", "award", "set aside", "patent illegality", "public policy", "34"],
  },
  {
    id: "ac-const-226",
    family: "Special Acts",
    primaryLabel: "Constitution Art. 226",
    equivalentLabel: "Writ Jurisdiction (HC)",
    sectionTokens: ["226"],
    subject: "High Court writ jurisdiction",
    lastUpdated: LAST_UPDATED_DATE,
    courtTag: "Madras / Delhi / All High Courts",
    caseSynopsis:
      "Empowers High Courts to issue writs (habeas corpus, mandamus, prohibition, quo warranto, certiorari) for enforcement of fundamental rights or 'any other purpose', subject to discretionary self-restraint where alternate remedies exist.",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Article 226 Constitution of India"),
    kanoonUrl: buildIndianKanoonSearchUrl("Article 226 Constitution of India writ"),
    keywords: ["article 226", "writ", "mandamus", "certiorari", "high court", "constitution"],
  },
];

function normalizeCompactQuery(raw: string): string {
  const compact = raw.toLowerCase().replace(/[\s.,\-–—_/()]+/g, "");
  // Treat common mobile typo of leading zero "0" as letter "o" for CPC Orders
  // (e.g., "07r11" -> "o7r11", "039" -> "o39", "07" -> "o7").
  return compact.replace(/^0(\d+(?:r\d+)?)$/, "o$1");
}

export function searchAllCodes(
  query: string,
  family: "ALL" | AllCodesFamily,
): AllCodeRecord[] {
  const familyFiltered =
    family === "ALL"
      ? ALL_CODES_RECORDS
      : ALL_CODES_RECORDS.filter((r) => r.family === family);

  const raw = query.trim();
  if (!raw) return familyFiltered;

  const qLower = raw.toLowerCase();
  const qNorm = qLower.replace(/\s+/g, "");
  const qCompact = normalizeCompactQuery(raw);

  // 1. Check compact alias matches first (handles O7R11, 07R11, 07 r11, order 7 rule 11, O39, 039, etc.)
  const aliasMatches = familyFiltered.filter((rec) =>
    (rec.aliases ?? []).some((alias) => {
      const aNorm = normalizeCompactQuery(alias);
      return aNorm === qCompact || alias.toLowerCase().replace(/[\s.,\-–—_/()]+/g, "") === qLower.replace(/[\s.,\-–—_/()]+/g, "");
    }),
  );
  if (aliasMatches.length > 0) {
    return aliasMatches;
  }

  // 2. Exact section number matching
  const isSectionQuery = /^\d+[a-z]?(\(\d+\))?$/i.test(qNorm);
  if (isSectionQuery) {
    const exact: AllCodeRecord[] = [];
    for (const rec of familyFiltered) {
      const matched = rec.sectionTokens.some((tok) => {
        const t = tok.toLowerCase();
        const tBase = t.replace(/\(.*$/, "");
        return t === qNorm || tBase === qNorm;
      });
      if (matched) exact.push(rec);
    }
    return exact;
  }

  // 3. Prevent loose single-character noise
  if (qLower.length < 2) {
    return [];
  }

  const escaped = qLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wordRe = new RegExp(`\\b${escaped}`, "i");

  return familyFiltered.filter((rec) => {
    const hay = [
      rec.primaryLabel,
      rec.equivalentLabel ?? "",
      rec.subject,
      rec.caseSynopsis,
      rec.courtTag,
      ...rec.keywords,
    ].join(" ");
    return wordRe.test(hay);
  });
}
