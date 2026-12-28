export type LawFamily =
  | "BNS / IPC"
  | "BNSS / CrPC"
  | "BSA / IEA"
  | "CPC"
  | "Constitution"
  | "Special Act";

export interface CrosswalkEntry {
  id: string;
  family: "BNS / IPC" | "BNSS / CrPC" | "BSA / IEA";
  legacyAct: string;
  legacySection: string;
  newAct: string;
  newSection: string;
  subject: string;
  indiaCodeUrl: string;
  kanoonUrl: string;
}

export interface DetectedLawReference {
  id: string;
  matchedText: string;
  family: LawFamily;
  actName: string;
  sectionLabel: string;
  equivalentLabel?: string;
  subject?: string;
  indiaCodeUrl: string;
  kanoonUrl: string;
}

export const ECOURTS_URL = "https://services.ecourts.gov.in/";
export const INDIA_CODE_HOME = "https://www.indiacode.gov.in/";
export const INDIAN_KANOON_HOME = "https://indiankanoon.org/";

export function buildIndiaCodeSearchUrl(query: string): string {
  return `https://www.indiacode.gov.in/search?location=%2F&query=${encodeURIComponent(query)}`;
}

export function buildIndianKanoonSearchUrl(query: string): string {
  return `https://indiankanoon.org/search/?formInput=${encodeURIComponent(query)}`;
}

/**
 * Curated canonical crosswalk between legacy criminal codes (IPC / CrPC / IEA)
 * and the new Bharatiya criminal laws (BNS / BNSS / BSA, 2023).
 * No verbatim Bare Act text or fabricated case citations are embedded here;
 * every entry links directly to official sources for verification.
 */
export const CROSSWALK_ENTRIES: CrosswalkEntry[] = [
  // BNS / IPC
  {
    id: "ipc-302-bns-103",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "302",
    newAct: "BNS",
    newSection: "103",
    subject: "Punishment for murder",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 103 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 302 IPC Section 103 BNS"),
  },
  {
    id: "ipc-304-bns-105",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "304",
    newAct: "BNS",
    newSection: "105",
    subject: "Culpable homicide not amounting to murder",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 105 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 304 IPC Section 105 BNS"),
  },
  {
    id: "ipc-307-bns-109",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "307",
    newAct: "BNS",
    newSection: "109",
    subject: "Attempt to murder",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 109 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 307 IPC Section 109 BNS"),
  },
  {
    id: "ipc-420-bns-318",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "420",
    newAct: "BNS",
    newSection: "318(4)",
    subject: "Cheating and dishonestly inducing delivery of property",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 318 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 420 IPC Section 318 BNS"),
  },
  {
    id: "ipc-406-bns-316",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "406",
    newAct: "BNS",
    newSection: "316(2)",
    subject: "Criminal breach of trust",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 316 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 406 IPC Section 316 BNS"),
  },
  {
    id: "ipc-498a-bns-85",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "498A",
    newAct: "BNS",
    newSection: "85",
    subject: "Cruelty by husband or relatives",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 85 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 498A IPC Section 85 BNS"),
  },
  {
    id: "ipc-506-bns-351",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "506",
    newAct: "BNS",
    newSection: "351",
    subject: "Criminal intimidation",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 351 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 506 IPC Section 351 BNS"),
  },
  {
    id: "ipc-34-bns-3-5",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "34",
    newAct: "BNS",
    newSection: "3(5)",
    subject: "Acts done by several persons in furtherance of common intention",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 3 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 34 IPC common intention BNS 3(5)"),
  },
  {
    id: "ipc-120b-bns-61",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "120B",
    newAct: "BNS",
    newSection: "61(2)",
    subject: "Criminal conspiracy",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 61 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 120B IPC Section 61 BNS"),
  },
  {
    id: "ipc-376-bns-64",
    family: "BNS / IPC",
    legacyAct: "IPC",
    legacySection: "376",
    newAct: "BNS",
    newSection: "64",
    subject: "Punishment for rape",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 64 Bharatiya Nyaya Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 376 IPC Section 64 BNS"),
  },
  // BNSS / CrPC
  {
    id: "crpc-482-bnss-528",
    family: "BNSS / CrPC",
    legacyAct: "CrPC",
    legacySection: "482",
    newAct: "BNSS",
    newSection: "528",
    subject: "Inherent powers of High Court (quashing)",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 528 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 482 CrPC Section 528 BNSS"),
  },
  {
    id: "crpc-438-bnss-482",
    family: "BNSS / CrPC",
    legacyAct: "CrPC",
    legacySection: "438",
    newAct: "BNSS",
    newSection: "482",
    subject: "Anticipatory bail (direction for grant of bail)",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 482 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 438 CrPC anticipatory bail Section 482 BNSS"),
  },
  {
    id: "crpc-439-bnss-483",
    family: "BNSS / CrPC",
    legacyAct: "CrPC",
    legacySection: "439",
    newAct: "BNSS",
    newSection: "483",
    subject: "Special powers of High Court / Sessions Court regarding bail",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 483 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 439 CrPC Section 483 BNSS"),
  },
  {
    id: "crpc-154-bnss-173",
    family: "BNSS / CrPC",
    legacyAct: "CrPC",
    legacySection: "154",
    newAct: "BNSS",
    newSection: "173",
    subject: "First Information Report (cognizable offences / Zero FIR / e-FIR)",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 173 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 154 CrPC Section 173 BNSS FIR"),
  },
  {
    id: "crpc-156-3-bnss-175-3",
    family: "BNSS / CrPC",
    legacyAct: "CrPC",
    legacySection: "156(3)",
    newAct: "BNSS",
    newSection: "175(3)",
    subject: "Magistrate direction to order police investigation",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 175 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 156(3) CrPC Section 175(3) BNSS"),
  },
  {
    id: "crpc-125-bnss-144",
    family: "BNSS / CrPC",
    legacyAct: "CrPC",
    legacySection: "125",
    newAct: "BNSS",
    newSection: "144",
    subject: "Order for maintenance of wives, children and parents",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 144 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 125 CrPC Section 144 BNSS maintenance"),
  },
  {
    id: "crpc-173-bnss-193",
    family: "BNSS / CrPC",
    legacyAct: "CrPC",
    legacySection: "173",
    newAct: "BNSS",
    newSection: "193",
    subject: "Report of police officer on completion of investigation (chargesheet)",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 193 Bharatiya Nagarik Suraksha Sanhita 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 173 CrPC Section 193 BNSS chargesheet"),
  },
  // BSA / IEA
  {
    id: "iea-65b-bsa-63",
    family: "BSA / IEA",
    legacyAct: "IEA",
    legacySection: "65B",
    newAct: "BSA",
    newSection: "63",
    subject: "Admissibility of electronic records and certificate",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 63 Bharatiya Sakshya Adhiniyam 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 65B Evidence Act Section 63 BSA"),
  },
  {
    id: "iea-45-bsa-39",
    family: "BSA / IEA",
    legacyAct: "IEA",
    legacySection: "45",
    newAct: "BSA",
    newSection: "39",
    subject: "Opinions of experts",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 39 Bharatiya Sakshya Adhiniyam 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 45 Evidence Act Section 39 BSA"),
  },
  {
    id: "iea-113b-bsa-118",
    family: "BSA / IEA",
    legacyAct: "IEA",
    legacySection: "113B",
    newAct: "BSA",
    newSection: "118",
    subject: "Presumption as to dowry death",
    indiaCodeUrl: buildIndiaCodeSearchUrl("Section 118 Bharatiya Sakshya Adhiniyam 2023"),
    kanoonUrl: buildIndianKanoonSearchUrl("Section 113B Evidence Act Section 118 BSA"),
  },
];

function normalizeSectionKey(raw: string): string {
  return raw.replace(/\s+/g, "").toUpperCase();
}

function findCrosswalkByActAndSection(
  act: string,
  sectionRaw: string,
): CrosswalkEntry | undefined {
  const normAct = act.toUpperCase();
  const normSec = normalizeSectionKey(sectionRaw);
  const baseSec = normSec.replace(/\(.*$/, "");

  return CROSSWALK_ENTRIES.find((entry) => {
    const legacyMatch =
      entry.legacyAct.toUpperCase() === normAct &&
      (normalizeSectionKey(entry.legacySection) === normSec ||
        normalizeSectionKey(entry.legacySection).replace(/\(.*$/, "") === baseSec);
    const newMatch =
      entry.newAct.toUpperCase() === normAct &&
      (normalizeSectionKey(entry.newSection) === normSec ||
        normalizeSectionKey(entry.newSection).replace(/\(.*$/, "") === baseSec);
    return legacyMatch || newMatch;
  });
}

function canonicalActName(abbrev: string): {
  family: LawFamily;
  full: string;
  key: string;
} {
  const cleaned = abbrev.replace(/[.\s]/g, "").toUpperCase();
  if (cleaned === "IPC" || cleaned === "INDIANPENALCODE") {
    return { family: "BNS / IPC", full: "Indian Penal Code, 1860", key: "IPC" };
  }
  if (cleaned === "BNS" || cleaned === "BHARATIYANYAYASANHITA") {
    return { family: "BNS / IPC", full: "Bharatiya Nyaya Sanhita, 2023", key: "BNS" };
  }
  if (cleaned === "CRPC") {
    return { family: "BNSS / CrPC", full: "Code of Criminal Procedure, 1973", key: "CrPC" };
  }
  if (cleaned === "BNSS") {
    return {
      family: "BNSS / CrPC",
      full: "Bharatiya Nagarik Suraksha Sanhita, 2023",
      key: "BNSS",
    };
  }
  if (cleaned === "IEA" || cleaned === "EVIDENCEACT" || cleaned === "INDIANEVIDENCEACT") {
    return { family: "BSA / IEA", full: "Indian Evidence Act, 1872", key: "IEA" };
  }
  if (cleaned === "BSA") {
    return {
      family: "BSA / IEA",
      full: "Bharatiya Sakshya Adhiniyam, 2023",
      key: "BSA",
    };
  }
  if (cleaned === "CPC") {
    return { family: "CPC", full: "Code of Civil Procedure, 1908", key: "CPC" };
  }
  if (cleaned === "NIACT" || cleaned === "NEGOTIABLEINSTRUMENTSACT") {
    return {
      family: "Special Act",
      full: "Negotiable Instruments Act, 1881",
      key: "NI Act",
    };
  }
  if (cleaned === "SARFAESI" || cleaned === "SARFAESIACT") {
    return {
      family: "Special Act",
      full: "SARFAESI Act, 2002",
      key: "SARFAESI Act",
    };
  }
  if (cleaned === "ARBITRATIONACT" || cleaned === "ACACT" || cleaned === "A&CACT") {
    return {
      family: "Special Act",
      full: "Arbitration & Conciliation Act, 1996",
      key: "Arbitration Act",
    };
  }
  return { family: "Special Act", full: abbrev.trim(), key: abbrev.trim() };
}

/**
 * Zero-token local extractor for Indian statutes, constitutional articles,
 * CPC Orders/Rules, and BNS/BNSS/BSA ↔ IPC/CrPC/IEA crosswalks.
 */
export function extractIndianLaws(input: string): DetectedLawReference[] {
  const text = input.trim();
  if (!text) return [];

  const found = new Map<string, DetectedLawReference>();

  const addRef = (ref: DetectedLawReference) => {
    if (!found.has(ref.id)) {
      found.set(ref.id, ref);
    }
  };

  // 1. Sections with explicit Act names (IPC, BNS, CrPC, BNSS, IEA, BSA, CPC, NI Act, SARFAESI, Arbitration Act)
  const sectionPattern =
    /\b(?:sec(?:tion)?\.?|s\.|u\/s\.?)\s*(\d+[A-Z]?(?:\(\d+\))?(?:[\/\-,]\s*\d+[A-Z]?(?:\(\d+\))?)*)\s*(?:of\s+(?:the\s+)?)?(IPC|BNS|Cr\.?P\.?C\.?|BNSS|IEA|Indian\s+Evidence\s+Act|Evidence\s+Act|BSA|CPC|N\.?I\.?\s*Act|Negotiable\s+Instruments\s+Act|SARFAESI(?:\s+Act)?|Arbitration(?:\s+&\s+Conciliation|\s+and\s+Conciliation)?\s+Act|A&C\s+Act)\b/gi;

  let match: RegExpExecArray | null;
  while ((match = sectionPattern.exec(text)) !== null) {
    const matchedText = match[0].trim();
    const sectionRaw = match[1].trim();
    const actMeta = canonicalActName(match[2]);
    const cw = findCrosswalkByActAndSection(actMeta.key, sectionRaw);

    let equivalentLabel: string | undefined;
    if (cw) {
      if (actMeta.key.toUpperCase() === cw.legacyAct.toUpperCase()) {
        equivalentLabel = `↔ Sec ${cw.newSection} ${cw.newAct}`;
      } else {
        equivalentLabel = `↔ Sec ${cw.legacySection} ${cw.legacyAct}`;
      }
    }

    const query = `Section ${sectionRaw} ${actMeta.full}`;
    addRef({
      id: `${actMeta.key.toLowerCase()}-${normalizeSectionKey(sectionRaw)}`,
      matchedText,
      family: actMeta.family,
      actName: actMeta.key,
      sectionLabel: `Sec ${sectionRaw} ${actMeta.key}`,
      equivalentLabel,
      subject: cw?.subject,
      indiaCodeUrl: buildIndiaCodeSearchUrl(query),
      kanoonUrl: buildIndianKanoonSearchUrl(`Section ${sectionRaw} ${actMeta.key}`),
    });
  }

  // 2. CPC Orders & Rules (e.g., Order 7 Rule 11 CPC, Order 39 Rules 1-2 CPC, Order IX Rule 13)
  const orderPattern =
    /\bOrder\s+([IVXLC]+|\d+)\s+(?:Rule[s]?\s+([\dA-Za-z\-–,\s&]+?))?(?:\s+(?:of\s+(?:the\s+)?)?CPC)?\b(?=\s|[,.;)]|$)/gi;
  while ((match = orderPattern.exec(text)) !== null) {
    const orderNum = match[1].toUpperCase();
    const rulePart = match[2]?.trim().replace(/\s+CPC$/i, "").replace(/[,.;]$/, "");
    const hasCpcContext =
      /CPC/i.test(match[0]) || /\bCPC\b/i.test(text);
    if (!hasCpcContext && !rulePart) continue;

    const sectionLabel = rulePart
      ? `Order ${orderNum} Rule ${rulePart} CPC`
      : `Order ${orderNum} CPC`;
    const id = `cpc-order-${orderNum}-${(rulePart ?? "all").replace(/\s+/g, "").toLowerCase()}`;

    addRef({
      id,
      matchedText: match[0].trim(),
      family: "CPC",
      actName: "CPC",
      sectionLabel,
      subject: "Civil procedural filing / application",
      indiaCodeUrl: buildIndiaCodeSearchUrl(`${sectionLabel} Code of Civil Procedure`),
      kanoonUrl: buildIndianKanoonSearchUrl(sectionLabel),
    });
  }

  // 3. Constitutional Articles (Article 226, 227, 32, 14, 21, 136, etc.)
  const articlePattern = /\b(?:Art(?:icle)?\.?)\s*(\d{1,3}[A-Z]?(?:\(\d+\))?)\b/gi;
  while ((match = articlePattern.exec(text)) !== null) {
    const artNum = match[1].toUpperCase();
    const sectionLabel = `Article ${artNum}`;
    const subjectMap: Record<string, string> = {
      "14": "Equality before law",
      "19": "Protection of certain rights (freedoms)",
      "21": "Protection of life and personal liberty",
      "32": "Writ jurisdiction — Supreme Court",
      "136": "Special Leave Petition (SLP) — Supreme Court",
      "226": "Writ jurisdiction — High Courts",
      "227": "Power of superintendence — High Courts",
    };
    const baseArt = artNum.replace(/\(.*$/, "");

    addRef({
      id: `const-art-${normalizeSectionKey(artNum)}`,
      matchedText: match[0].trim(),
      family: "Constitution",
      actName: "Constitution",
      sectionLabel,
      subject: subjectMap[baseArt] ?? "Constitutional provision",
      indiaCodeUrl: buildIndiaCodeSearchUrl(`${sectionLabel} Constitution of India`),
      kanoonUrl: buildIndianKanoonSearchUrl(`${sectionLabel} Constitution of India`),
    });
  }

  return Array.from(found.values());
}
