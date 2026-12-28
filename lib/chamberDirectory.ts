export type CourtJurisdiction =
  | "Madras High Court"
  | "Bombay High Court"
  | "Delhi High Court"
  | "Karnataka High Court"
  | "Supreme Court of India"
  | "District / Sessions Courts";

export interface ChamberEntry {
  id: string;
  name: string;
  court: CourtJurisdiction;
  city: string;
  enrolmentNo: string;
  barAssociation: string;
  qualifications: string;
  practiceAreas: string[];
  contact: {
    email: string;
    phone: string;
  };
  clearChamberFirmPartner: true;
}

export const COURT_JURISDICTIONS: CourtJurisdiction[] = [
  "Supreme Court of India",
  "Madras High Court",
  "Bombay High Court",
  "Delhi High Court",
  "Karnataka High Court",
  "District / Sessions Courts",
];

export const PRACTICE_AREA_FILTERS = [
  "ALL",
  "Civil",
  "Criminal Quashing",
  "Writ",
  "NI Act",
  "Consumer",
  "Arbitration",
  "Family",
  "SARFAESI",
] as const;

export const BCI_RULE_36_NOTICE =
  "Factual directory only per Bar Council of India Rule 36 (2008 Schedule). ClearChamber does not advertise, rank, solicit work, or charge referral fees/fee-sharing. Any engagement and fee terms are agreed privately between the citizen and the advocate.";

/**
 * Sample factual directory entries of partner chambers using ClearChamber Firm Mode.
 * Strictly limited to BCI Rule 36 factual particulars (no ratings, reviews, rankings,
 * testimonials, success rates, or public fee schedules).
 * Always rendered in alphabetical order by chamber name.
 */
const RAW_CHAMBER_DIRECTORY: ChamberEntry[] = [
  {
    id: "mhc-anand-associates",
    name: "Anand & Subramanian Chambers (Sample)",
    court: "Madras High Court",
    city: "Chennai, Tamil Nadu",
    enrolmentNo: "MS/1234/2018",
    barAssociation: "Madras Bar Association",
    qualifications: "B.A., LL.B. (Hons.)",
    practiceAreas: ["Civil", "Writ", "Criminal Quashing", "NI Act"],
    contact: {
      email: "registry.sample@anandchambers.example",
      phone: "+91 44 0000 1101",
    },
    clearChamberFirmPartner: true,
  },
  {
    id: "bhc-deshmukh-chambers",
    name: "Deshmukh & Kulkarni Law Office (Sample)",
    court: "Bombay High Court",
    city: "Mumbai, Maharashtra",
    enrolmentNo: "MAH/2410/2016",
    barAssociation: "Bombay Bar Association",
    qualifications: "B.L.S., LL.B., LL.M.",
    practiceAreas: ["Civil", "Arbitration", "SARFAESI", "Writ"],
    contact: {
      email: "desk.sample@deshmukhlegal.example",
      phone: "+91 22 0000 2204",
    },
    clearChamberFirmPartner: true,
  },
  {
    id: "dhc-khanna-mehta",
    name: "Khanna & Mehta Advocates (Sample)",
    court: "Delhi High Court",
    city: "New Delhi",
    enrolmentNo: "D/1872/2015",
    barAssociation: "Delhi High Court Bar Association",
    qualifications: "B.A., LL.B. (Hons.)",
    practiceAreas: ["Criminal Quashing", "Writ", "Arbitration", "NI Act"],
    contact: {
      email: "office.sample@khannamehta.example",
      phone: "+91 11 0000 3310",
    },
    clearChamberFirmPartner: true,
  },
  {
    id: "khc-rao-iyer",
    name: "Rao & Iyer Chamber (Sample)",
    court: "Karnataka High Court",
    city: "Bengaluru, Karnataka",
    enrolmentNo: "KAR/1509/2017",
    barAssociation: "Advocates' Association, Bengaluru",
    qualifications: "B.B.A., LL.B.",
    practiceAreas: ["Civil", "Consumer", "Writ", "Arbitration"],
    contact: {
      email: "chambers.sample@raoiyer.example",
      phone: "+91 80 0000 4412",
    },
    clearChamberFirmPartner: true,
  },
  {
    id: "sci-sengupta-chambers",
    name: "Sengupta & Nair Chambers (Sample)",
    court: "Supreme Court of India",
    city: "New Delhi",
    enrolmentNo: "D/0912/2012",
    barAssociation: "Supreme Court Bar Association",
    qualifications: "B.A., LL.B. (Hons.), LL.M.",
    practiceAreas: ["Writ", "Criminal Quashing", "Civil", "Arbitration"],
    contact: {
      email: "filing.sample@senguptanair.example",
      phone: "+91 11 0000 5508",
    },
    clearChamberFirmPartner: true,
  },
  {
    id: "dsc-sundaram-counsel",
    name: "Sundaram District Practice (Sample)",
    court: "District / Sessions Courts",
    city: "Chennai, Tamil Nadu",
    enrolmentNo: "MS/2984/2019",
    barAssociation: "Madras High Court Advocates Association",
    qualifications: "B.Com., LL.B.",
    practiceAreas: ["Civil", "Consumer", "NI Act", "Family"],
    contact: {
      email: "counsel.sample@sundarampractice.example",
      phone: "+91 44 0000 6615",
    },
    clearChamberFirmPartner: true,
  },
  {
    id: "dhc-verma-associates",
    name: "Verma & Kapoor Law Chambers (Sample)",
    court: "Delhi High Court",
    city: "New Delhi",
    enrolmentNo: "D/3104/2020",
    barAssociation: "Delhi High Court Bar Association",
    qualifications: "B.A., LL.B.",
    practiceAreas: ["Civil", "Consumer", "Family", "SARFAESI"],
    contact: {
      email: "intake.sample@vermakapoor.example",
      phone: "+91 11 0000 7721",
    },
    clearChamberFirmPartner: true,
  },
];

// Always sorted alphabetically by chamber name (never ranked by payment).
export const CHAMBER_DIRECTORY: ChamberEntry[] = [...RAW_CHAMBER_DIRECTORY].sort(
  (a, b) => a.name.localeCompare(b.name),
);

/**
 * Best-effort local court detector from pasted notice text.
 */
export function detectCourtFromText(text: string): CourtJurisdiction | "ALL" {
  const lower = text.toLowerCase();
  if (lower.includes("supreme court") || /\bslp\b|\bsc\b/.test(lower)) {
    return "Supreme Court of India";
  }
  if (lower.includes("madras high court") || lower.includes("madras hc") || lower.includes("chennai")) {
    return "Madras High Court";
  }
  if (lower.includes("bombay high court") || lower.includes("bombay hc") || lower.includes("mumbai")) {
    return "Bombay High Court";
  }
  if (lower.includes("delhi high court") || lower.includes("delhi hc")) {
    return "Delhi High Court";
  }
  if (lower.includes("karnataka high court") || lower.includes("karnataka hc") || lower.includes("bengaluru") || lower.includes("bangalore")) {
    return "Karnataka High Court";
  }
  if (
    lower.includes("district court") ||
    lower.includes("sessions court") ||
    lower.includes("magistrate") ||
    lower.includes("consumer commission") ||
    lower.includes("consumer forum") ||
    lower.includes("civil recovery suit")
  ) {
    return "District / Sessions Courts";
  }
  return "ALL";
}
