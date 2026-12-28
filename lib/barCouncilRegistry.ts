export interface BarCouncil {
  id: string;
  name: string;
  shortName: string;
  jurisdiction: string;
  officialUrl: string;
  lastUpdated: string;
}

export interface BarCommittee {
  id: string;
  councilId: string;
  name: string;
  mandate: string;
  officialUrl: string;
  lastUpdated: string;
}

export type BarRoleCategory = "office-bearer" | "committee" | "directory";

export interface BarMember {
  id: string;
  councilId: string;
  committeeId?: string;
  name: string;
  designation: string;
  enrolmentNo?: string;
  courtOrBar: string;
  roleCategory: BarRoleCategory;
  sourceUrl: string;
  lastUpdated: string;
}

const REGISTRY_UPDATED = "28 DEC 2026";

/**
 * Seed institutional records for the Bar Council & Committee Registry.
 * Structured for direct migration to Supabase tables or CSV/JSON imports.
 * No individual office-bearer names or personal phone numbers are fabricated;
 * all records direct advocates to verify current rosters on official portals.
 */
export const BAR_COUNCILS: BarCouncil[] = [
  {
    id: "bci",
    name: "Bar Council of India",
    shortName: "BCI",
    jurisdiction: "All-India · Statutory Regulator (Advocates Act, 1961)",
    officialUrl: "https://www.barcouncilofindia.org",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bctnp",
    name: "Bar Council of Tamil Nadu & Puducherry",
    shortName: "TN & Puducherry",
    jurisdiction: "Tamil Nadu & Union Territory of Puducherry",
    officialUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
];

export const BAR_COMMITTEES: BarCommittee[] = [
  // Bar Council of India
  {
    id: "bci-exec",
    councilId: "bci",
    name: "Executive Committee",
    mandate:
      "Oversees administrative affairs, budgeting, staffing, and implementation of Council resolutions under the Advocates Act, 1961.",
    officialUrl: "https://www.barcouncilofindia.org/info/committees",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bci-disciplinary",
    councilId: "bci",
    name: "Disciplinary Committee",
    mandate:
      "Adjudicates appeals and original proceedings concerning professional misconduct under Sections 35–38 of the Advocates Act, 1961.",
    officialUrl: "https://www.barcouncilofindia.org/info/committees",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bci-enrolment",
    councilId: "bci",
    name: "Enrolment Committee",
    mandate:
      "Reviews statutory eligibility standards, transfers across State Bar Councils, and recognition of law degrees.",
    officialUrl: "https://www.barcouncilofindia.org/info/committees",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bci-legal-aid",
    councilId: "bci",
    name: "Legal Aid Committee",
    mandate:
      "Coordinates legal aid policies and institutional welfare initiatives for indigent litigants and advocates.",
    officialUrl: "https://www.barcouncilofindia.org/info/committees",
    lastUpdated: REGISTRY_UPDATED,
  },

  // Bar Council of Tamil Nadu & Puducherry
  {
    id: "bctnp-exec",
    councilId: "bctnp",
    name: "Executive Committee",
    mandate:
      "Manages day-to-day administration, official circulars, and statutory affairs for advocates enrolled in Tamil Nadu & Puducherry.",
    officialUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bctnp-disciplinary",
    councilId: "bctnp",
    name: "Disciplinary Committee",
    mandate:
      "Hears referred complaints and conducts inquiries relating to professional conduct under Section 35 of the Advocates Act, 1961.",
    officialUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bctnp-enrolment",
    councilId: "bctnp",
    name: "Enrolment Committee",
    mandate:
      "Processes advocate enrolment applications, document verification, and issuance of Certificates of Practice.",
    officialUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bctnp-legal-aid",
    councilId: "bctnp",
    name: "Legal Aid Committee",
    mandate:
      "Supports legal awareness programs, welfare fund administration, and access-to-justice coordination across the State.",
    officialUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
];

export const BAR_MEMBERS: BarMember[] = [
  // BCI Office Bearers (verification placeholders — swap with verified CSV/JSON/Supabase rows)
  {
    id: "bci-ob-chair",
    councilId: "bci",
    name: "Verify current Chairman roster",
    designation: "Chairman · Bar Council of India",
    courtOrBar: "Bar Council of India, New Delhi",
    roleCategory: "office-bearer",
    sourceUrl: "https://www.barcouncilofindia.org",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bci-ob-vice",
    councilId: "bci",
    name: "Verify current Vice-Chairman roster",
    designation: "Vice-Chairman · Bar Council of India",
    courtOrBar: "Bar Council of India, New Delhi",
    roleCategory: "office-bearer",
    sourceUrl: "https://www.barcouncilofindia.org",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bci-ob-sec",
    councilId: "bci",
    name: "Verify Secretary / Registry Office",
    designation: "Secretary · Official Registry",
    courtOrBar: "Bar Council of India, New Delhi",
    roleCategory: "office-bearer",
    sourceUrl: "https://www.barcouncilofindia.org",
    lastUpdated: REGISTRY_UPDATED,
  },
  // BCI Directory / Lists
  {
    id: "bci-dir-roll",
    councilId: "bci",
    name: "All-India Advocate Verification & AIBE Portal",
    designation: "Official Roll & Certificate of Practice",
    courtOrBar: "Bar Council of India (National)",
    roleCategory: "directory",
    sourceUrl: "https://www.barcouncilofindia.org",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bci-dir-rules",
    councilId: "bci",
    name: "BCI Rules (Part VI · Standards of Conduct & Rule 36)",
    designation: "Official Statutory Rules Index",
    courtOrBar: "Bar Council of India (National)",
    roleCategory: "directory",
    sourceUrl: "https://www.barcouncilofindia.org",
    lastUpdated: REGISTRY_UPDATED,
  },

  // BCTNP Office Bearers
  {
    id: "bctnp-ob-chair",
    councilId: "bctnp",
    name: "Thiru K. Kathiravan",
    designation: "Chairman, Bar Council of Tamil Nadu & Puducherry",
    courtOrBar: "Bar Council Buildings, High Court Campus, Chennai",
    roleCategory: "office-bearer",
    sourceUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bctnp-ob-vice",
    councilId: "bctnp",
    name: "Thiru E. Balamurugan",
    designation: "Vice Chairman, Bar Council of Tamil Nadu & Puducherry",
    courtOrBar: "Bar Council Buildings, High Court Campus, Chennai",
    roleCategory: "office-bearer",
    sourceUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bctnp-ob-bci",
    councilId: "bctnp",
    name: "Thiru P. S. Amalraj",
    designation: "BCI Member, Bar Council of Tamil Nadu & Puducherry",
    courtOrBar: "Bar Council of India / High Court Campus, Chennai",
    roleCategory: "office-bearer",
    sourceUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
  // BCTNP Directory / Lists
  {
    id: "bctnp-dir-roll",
    councilId: "bctnp",
    name: "State Advocate Roll & Enrolment Verification",
    designation: "Official Enrolment Lookup",
    enrolmentNo: "MS/XXXX/YYYY (Verify on portal)",
    courtOrBar: "Tamil Nadu & Puducherry State Roll",
    roleCategory: "directory",
    sourceUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
  {
    id: "bctnp-dir-circulars",
    councilId: "bctnp",
    name: "Official Circulars, Notices & Election Lists",
    designation: "Institutional Bulletins Archive",
    courtOrBar: "High Court Campus, Chennai",
    roleCategory: "directory",
    sourceUrl: "https://www.bctnpy.org/info/members",
    lastUpdated: REGISTRY_UPDATED,
  },
];
