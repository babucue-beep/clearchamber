export type StatuteDomain = "CrPC_BNSS" | "IEA_BSA" | "IPC_BNS";

export interface StatuteMapping {
  domain: StatuteDomain;
  legacy_code: string;
  new_code: string;
  subject: string;
  legacy_text: string;
  new_text: string;
  key_changes: string;
  india_code_url: string;
  kanoon_query: string;
}

export const STATUTE_MAPPINGS: StatuteMapping[] = [
  // IPC -> BNS (10)
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 302 IPC",
    new_code: "Sec 103 BNS",
    subject: "Punishment for murder",
    legacy_text:
      "Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.",
    new_text:
      "Sub-section (1) retains death or life imprisonment and fine for murder. Sub-section (2) expressly adds mob-lynching punishment when a group of five or more acting in concert commits murder on grounds of race, caste, community, sex, place of birth, language, personal belief, or similar ground.",
    key_changes:
      "Numbering shifted 302 → 103; adds new explicit mob-lynching sub-section 103(2) with death or life imprisonment and fine.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20103%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 302 IPC Section 103 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 304 IPC",
    new_code: "Sec 105 BNS",
    subject: "Culpable homicide not amounting to murder",
    legacy_text:
      "Punishes culpable homicide not amounting to murder with life imprisonment or up to 10 years and fine if done with intention to cause death/likely bodily injury; or up to 10 years/fine if done with knowledge without intention.",
    new_text:
      "Retains the two-tier punishment structure for culpable homicide not amounting to murder, imposing life imprisonment or imprisonment not less than 5 years (up to 10 years) and fine for the intentional limb.",
    key_changes:
      "Numbering shifted 304 → 105; introduces a minimum 5-year floor for the first limb (intentional culpable homicide).",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20105%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 304 IPC Section 105 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 307 IPC",
    new_code: "Sec 109 BNS",
    subject: "Attempt to murder",
    legacy_text:
      "Whoever acts with intention or knowledge under circumstances that if death resulted they would be guilty of murder faces up to 10 years and fine; if hurt is caused, life imprisonment or up to 10 years; separate higher limb for life-convicts causing hurt.",
    new_text:
      "Preserves attempt-to-murder ingredients and punishments across sub-sections (1) and (2), updating cross-references to life-imprisonment offenders.",
    key_changes:
      "Numbering shifted 307 → 109; substantive ingredients and sentencing ceilings remain materially aligned.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20109%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 307 IPC Section 109 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 420 IPC",
    new_code: "Sec 318(4) BNS",
    subject: "Cheating and dishonestly inducing delivery of property",
    legacy_text:
      "Covers aggravated cheating where the deceived person is dishonestly induced to deliver property or alter/destroy a valuable security; punishable with up to 7 years imprisonment and fine.",
    new_text:
      "Consolidates cheating and its aggravated forms inside Section 318; sub-section (4) mirrors the 7-year and fine penalty for cheating inducing delivery of property or alteration/destruction of valuable security.",
    key_changes:
      "Numbering shifted 420 → 318(4); consolidated under a single unified cheating section (Sec 318).",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20318%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 420 IPC Section 318 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 406 IPC",
    new_code: "Sec 316(2) BNS",
    subject: "Criminal breach of trust",
    legacy_text:
      "Punishes criminal breach of trust (defined separately in Sec 405 IPC) with imprisonment up to 3 years, or fine, or both.",
    new_text:
      "Consolidates definition and punishment inside Section 316; sub-section (2) increases the maximum imprisonment ceiling for ordinary criminal breach of trust up to 5 years, or fine, or both.",
    key_changes:
      "Numbering shifted 406 → 316(2); maximum prison term raised from 3 years to 5 years and definition folded into Sec 316.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20316%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 406 IPC Section 316 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 498A IPC",
    new_code: "Sec 85 BNS",
    subject: "Cruelty by husband or relatives",
    legacy_text:
      "Punishes a husband or relative subjecting a woman to cruelty (willful conduct likely to drive her to suicide/grave injury, or unlawful dowry harassment) with up to 3 years and fine.",
    new_text:
      'Retains the offence and up to 3-year imprisonment plus fine in Section 85, while placing the definition of "cruelty" in a separate adjacent section (Section 86 BNS).',
    key_changes:
      "Numbering shifted 498A → 85; definition of cruelty is carved out cleanly into Section 86 BNS.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%2085%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 498A IPC Section 85 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 506 IPC",
    new_code: "Sec 351 BNS",
    subject: "Criminal intimidation",
    legacy_text:
      "Punishes criminal intimidation (defined in Sec 503 IPC) with up to 2 years/fine, and aggravated threats (death, grievous hurt, property destruction) with up to 7 years/fine.",
    new_text:
      "Merges definition and punishment in Section 351: sub-section (1) defines criminal intimidation, (2) covers up to 2 years/fine, and (3) covers aggravated threats up to 7 years/fine.",
    key_changes:
      "Numbering shifted 506 → 351; consolidates former Sec 503 and Sec 506 into one unified section.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20351%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 506 IPC Section 351 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 34 IPC",
    new_code: "Sec 3(5) BNS",
    subject: "Acts done by several persons in furtherance of common intention",
    legacy_text:
      "When a criminal act is done by several persons in furtherance of the common intention of all, each person is liable as if done by that person alone.",
    new_text:
      "Incorporated verbatim in substance as sub-section (5) of Section 3 BNS general explanations governing joint liability.",
    key_changes:
      "Standalone Sec 34 moved into consolidated general explanations as Sec 3(5) BNS.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%203%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 34 IPC common intention BNS 3(5)",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 120B IPC",
    new_code: "Sec 61(2) BNS",
    subject: "Criminal conspiracy",
    legacy_text:
      "Punishes parties to a criminal conspiracy for offences punishable with death/life/2+ years in the same manner as abetment; other conspiracies carry up to 6 months, fine, or both.",
    new_text:
      "Combines former Sec 120A (definition) and Sec 120B (punishment) into Section 61; sub-section (2) prescribes abetment-level or up to 6-month punishment accordingly.",
    key_changes:
      "Numbering shifted 120B → 61(2); definition and punishment unified in Section 61 BNS.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%2061%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 120B IPC Section 61 BNS",
  },
  {
    domain: "IPC_BNS",
    legacy_code: "Sec 376 IPC",
    new_code: "Sec 64 BNS",
    subject: "Punishment for rape",
    legacy_text:
      "Prescribes rigorous imprisonment not less than 10 years (extendable to life) and fine for rape, with higher mandatory minimums for aggravated categories.",
    new_text:
      "Retains rigorous imprisonment of not less than 10 years up to life imprisonment and fine in Section 64, reorganizing related sexual offences into Chapter V.",
    key_changes:
      "Numbering shifted 376 → 64; reorganized under Chapter V (Offences against Woman and Child).",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%2064%20Bharatiya%20Nyaya%20Sanhita%202023",
    kanoon_query: "Section 376 IPC Section 64 BNS",
  },

  // CrPC -> BNSS (7)
  {
    domain: "CrPC_BNSS",
    legacy_code: "Sec 482 CrPC",
    new_code: "Sec 528 BNSS",
    subject: "Inherent powers of High Court (quashing)",
    legacy_text:
      "Saving of inherent powers of the High Court to make such orders as may be necessary to give effect to any order under the Code, prevent abuse of the process of any Court, or otherwise secure the ends of justice.",
    new_text:
      "Retains the exact inherent-powers saving clause of High Courts to give effect to orders under the Sanhita, prevent abuse of process of any Court, or otherwise secure the ends of justice.",
    key_changes:
      'Numbering shifted 482 → 528; references updated from "Code" to "Sanhita" while preserving settled quashing jurisprudence.',
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20528%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023",
    kanoon_query: "Section 482 CrPC Section 528 BNSS",
  },
  {
    domain: "CrPC_BNSS",
    legacy_code: "Sec 438 CrPC",
    new_code: "Sec 482 BNSS",
    subject: "Anticipatory bail (direction for grant of bail)",
    legacy_text:
      "Empowers the High Court or Court of Session to direct release on bail in the event of arrest, considering gravity, antecedents, possibility of fleeing, and whether accusations are intended to injure or humiliate; lists statutory conditions.",
    new_text:
      "Retains anticipatory bail power of High Court and Court of Session while streamlining procedural clauses and omitting the older Maharashtra/state-specific provisional sub-clauses previously debated under CrPC.",
    key_changes:
      "Numbering shifted 438 → 482; streamlined factors/conditions clause for pre-arrest bail.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20482%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023",
    kanoon_query: "Section 438 CrPC anticipatory bail Section 482 BNSS",
  },
  {
    domain: "CrPC_BNSS",
    legacy_code: "Sec 439 CrPC",
    new_code: "Sec 483 BNSS",
    subject: "Special powers of High Court / Sessions Court regarding bail",
    legacy_text:
      "Grants High Court and Court of Session special powers to direct release on bail, modify or set aside conditions, and re-arrest a person released on bail; mandates notice to Public Prosecutor in specified serious offences.",
    new_text:
      "Preserves special bail and condition-modification powers of High Court and Court of Session, updating cross-referenced serious offences to the corresponding BNS provisions.",
    key_changes:
      "Numbering shifted 439 → 483; updated statutory cross-references for mandatory Public Prosecutor notice.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20483%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023",
    kanoon_query: "Section 439 CrPC Section 483 BNSS",
  },
  {
    domain: "CrPC_BNSS",
    legacy_code: "Sec 154 CrPC",
    new_code: "Sec 173 BNSS",
    subject: "First Information Report (cognizable offences / Zero FIR / e-FIR)",
    legacy_text:
      "Requires officer-in-charge of a police station to reduce information of a cognizable offence into writing, read it over, obtain signature, and give a free copy to the informant. No express statutory Zero FIR / electronic communication rule.",
    new_text:
      "Explicitly codifies Zero FIR (regardless of area where offence was committed), electronic FIR (e-FIR) signed within 3 days, and optional 14-day preliminary inquiry with DSP permission for offences punishable 3–7 years.",
    key_changes:
      "Numbering shifted 154 → 173; major addition of Zero FIR, e-FIR (3-day signature), and structured 14-day preliminary inquiry.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20173%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023",
    kanoon_query: "Section 154 CrPC Section 173 BNSS FIR",
  },
  {
    domain: "CrPC_BNSS",
    legacy_code: "Sec 156(3) CrPC",
    new_code: "Sec 175(3) BNSS",
    subject: "Magistrate direction to order police investigation",
    legacy_text:
      "Any Magistrate empowered under Sec 190 may order an investigation by a police officer into a cognizable case.",
    new_text:
      "Allows the Magistrate to order investigation only after considering an affidavit-supported application (post refusal under Sec 173(4)), after making necessary inquiry and considering submissions of the police officer.",
    key_changes:
      "Numbering shifted 156(3) → 175(3); expressly requires prior Sec 173(4) step, sworn affidavit, and consideration of police officer submissions.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20175%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023",
    kanoon_query: "Section 156(3) CrPC Section 175(3) BNSS",
  },
  {
    domain: "CrPC_BNSS",
    legacy_code: "Sec 125 CrPC",
    new_code: "Sec 144 BNSS",
    subject: "Order for maintenance of wives, children and parents",
    legacy_text:
      "Empowers a Magistrate of the first class to order monthly allowance for maintenance of wife, legitimate/illegitimate children, and father or mother unable to maintain themselves; provides interim maintenance timelines.",
    new_text:
      "Substantively mirrors Section 125 CrPC for maintenance of wives, children, and parents, including interim maintenance within 60 days from service of notice.",
    key_changes:
      "Numbering shifted 125 → 144; preserves core maintenance remedy, eligibility, and 60-day interim maintenance direction.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20144%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023",
    kanoon_query: "Section 125 CrPC Section 144 BNSS maintenance",
  },
  {
    domain: "CrPC_BNSS",
    legacy_code: "Sec 173 CrPC",
    new_code: "Sec 193 BNSS",
    subject: "Report of police officer on completion of investigation (chargesheet)",
    legacy_text:
      "Requires forwarding a police report upon completing investigation (chargesheet) with particulars, witness statements, and documents; permits further investigation under sub-section (8).",
    new_text:
      "Permits electronic transmission of the police report, mandates informing the informant/victim of investigation progress within 90 days (including electronically), and requires leave of court for further investigation during trial.",
    key_changes:
      "Numbering shifted 173 → 193; adds electronic filing, 90-day victim progress update, and 90-day limit for further investigation during trial unless extended.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20193%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023",
    kanoon_query: "Section 173 CrPC Section 193 BNSS chargesheet",
  },

  // IEA -> BSA (3)
  {
    domain: "IEA_BSA",
    legacy_code: "Sec 65B IEA",
    new_code: "Sec 63 BSA",
    subject: "Admissibility of electronic records and certificate",
    legacy_text:
      "Electronic records printed/copied on optical or magnetic media are deemed documents and admissible subject to a certificate signed by a person in responsible official position identifying the record and device.",
    new_text:
      "Expands scope to semiconductor memory and any communication device (including cloud/servers/smartphones), prescribes a Schedule-format certificate signed by both the person in charge and an expert, and integrates hash-value verification.",
    key_changes:
      "Numbering shifted 65B → 63; broadens devices to semiconductor memory/cloud and introduces standardized Schedule certificate with expert sign-off & hash field.",
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%2063%20Bharatiya%20Sakshya%20Adhiniyam%202023",
    kanoon_query: "Section 65B Evidence Act Section 63 BSA",
  },
  {
    domain: "IEA_BSA",
    legacy_code: "Sec 45 IEA",
    new_code: "Sec 39 BSA",
    subject: "Opinions of experts",
    legacy_text:
      "Makes opinions of persons specially skilled in foreign law, science, art, or identity of handwriting/finger impressions relevant facts; Sec 45A separately covers Examiner of Electronic Evidence.",
    new_text:
      'Combines traditional expert opinions in Sec 39(1) with "any other field" (broadened wording) and expressly places Examiner of Electronic Evidence inside Sec 39(2).',
    key_changes:
      'Numbering shifted 45 → 39; adds "any other field" for expert testimony and integrates Examiner of Electronic Evidence (old Sec 45A) into Sec 39(2).',
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%2039%20Bharatiya%20Sakshya%20Adhiniyam%202023",
    kanoon_query: "Section 45 Evidence Act Section 39 BSA",
  },
  {
    domain: "IEA_BSA",
    legacy_code: "Sec 113B IEA",
    new_code: "Sec 118 BSA",
    subject: "Presumption as to dowry death",
    legacy_text:
      "When the question is whether a person committed dowry death and it is shown that soon before death the woman was subjected to cruelty/harassment in connection with demand for dowry, the Court shall presume such person caused the dowry death.",
    new_text:
      'Preserves the mandatory statutory presumption ("shall presume") for dowry death where cruelty or harassment in connection with dowry demand occurred soon before death.',
    key_changes:
      'Numbering shifted 113B → 118; substantive presumption and "soon before her death" test remain unchanged.',
    india_code_url:
      "https://www.indiacode.gov.in/search?location=%2F&query=Section%20118%20Bharatiya%20Sakshya%20Adhiniyam%202023",
    kanoon_query: "Section 113B Evidence Act Section 118 BSA",
  },
];

function normalizeCode(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9()]/g, "");
}

export function findStatuteMapping(
  legacyOrPrimary: string,
  newOrSecondary?: string,
): StatuteMapping | undefined {
  const normA = normalizeCode(legacyOrPrimary);
  const normB = newOrSecondary ? normalizeCode(newOrSecondary) : "";

  return STATUTE_MAPPINGS.find((item) => {
    const leg = normalizeCode(item.legacy_code);
    const nw = normalizeCode(item.new_code);
    if (normA && normB) {
      return (leg.includes(normA) && nw.includes(normB)) || (nw.includes(normA) && leg.includes(normB));
    }
    return leg.includes(normA) || nw.includes(normA);
  });
}
