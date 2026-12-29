-- =============================================================================
-- ClearChamber: Statute Mappings (Side-by-Side Bare Act Reader)
-- and Indian Kanoon Search Cache (7-day TTL)
-- =============================================================================

create table if not exists public.statute_mappings (
  id uuid primary key default gen_random_uuid(),
  domain text not null check (domain in ('CrPC_BNSS', 'IEA_BSA', 'IPC_BNS')),
  legacy_code text not null,
  new_code text not null,
  subject text not null,
  legacy_text text not null,
  new_text text not null,
  key_changes text not null,
  india_code_url text not null,
  kanoon_query text not null,
  created_at timestamptz not null default now(),
  unique (domain, legacy_code, new_code)
);

create index if not exists idx_statute_mappings_domain
  on public.statute_mappings (domain);

create table if not exists public.kanoon_search_cache (
  query text primary key,
  results_json jsonb not null default '[]'::jsonb,
  cached_at timestamptz not null default now()
);

create index if not exists idx_kanoon_search_cache_cached_at
  on public.kanoon_search_cache (cached_at desc);

-- Row-Level Security
alter table public.statute_mappings enable row level security;
alter table public.kanoon_search_cache enable row level security;

drop policy if exists "Public read statute_mappings" on public.statute_mappings;
create policy "Public read statute_mappings"
  on public.statute_mappings for select
  using (true);

-- kanoon_search_cache is accessed strictly via server-side service_role key
-- (no anon/authenticated write policy so cache entries cannot be poisoned).

-- =============================================================================
-- Seed: All 20 Crosswalk Rows Shown on /firm
-- =============================================================================

insert into public.statute_mappings
  (domain, legacy_code, new_code, subject, legacy_text, new_text, key_changes, india_code_url, kanoon_query)
values
  -- IPC -> BNS (10)
  (
    'IPC_BNS',
    'Sec 302 IPC',
    'Sec 103 BNS',
    'Punishment for murder',
    'Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.',
    'Sub-section (1) retains death or life imprisonment and fine for murder. Sub-section (2) expressly adds mob-lynching punishment when a group of five or more acting in concert commits murder on grounds of race, caste, community, sex, place of birth, language, personal belief, or similar ground.',
    'Numbering shifted 302 → 103; adds new explicit mob-lynching sub-section 103(2) with death or life imprisonment and fine.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20103%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 302 IPC Section 103 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 304 IPC',
    'Sec 105 BNS',
    'Culpable homicide not amounting to murder',
    'Punishes culpable homicide not amounting to murder with life imprisonment or up to 10 years and fine if done with intention to cause death/likely bodily injury; or up to 10 years/fine if done with knowledge without intention.',
    'Retains the two-tier punishment structure for culpable homicide not amounting to murder, imposing life imprisonment or imprisonment not less than 5 years (up to 10 years) and fine for the intentional limb.',
    'Numbering shifted 304 → 105; introduces a minimum 5-year floor for the first limb (intentional culpable homicide).',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20105%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 304 IPC Section 105 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 307 IPC',
    'Sec 109 BNS',
    'Attempt to murder',
    'Whoever acts with intention or knowledge under circumstances that if death resulted they would be guilty of murder faces up to 10 years and fine; if hurt is caused, life imprisonment or up to 10 years; separate higher limb for life-convicts causing hurt.',
    'Preserves attempt-to-murder ingredients and punishments across sub-sections (1) and (2), updating cross-references to life-imprisonment offenders.',
    'Numbering shifted 307 → 109; substantive ingredients and sentencing ceilings remain materially aligned.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20109%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 307 IPC Section 109 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 420 IPC',
    'Sec 318(4) BNS',
    'Cheating and dishonestly inducing delivery of property',
    'Covers aggravated cheating where the deceived person is dishonestly induced to deliver property or alter/destroy a valuable security; punishable with up to 7 years imprisonment and fine.',
    'Consolidates cheating and its aggravated forms inside Section 318; sub-section (4) mirrors the 7-year and fine penalty for cheating inducing delivery of property or alteration/destruction of valuable security.',
    'Numbering shifted 420 → 318(4); consolidated under a single unified cheating section (Sec 318).',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20318%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 420 IPC Section 318 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 406 IPC',
    'Sec 316(2) BNS',
    'Criminal breach of trust',
    'Punishes criminal breach of trust (defined separately in Sec 405 IPC) with imprisonment up to 3 years, or fine, or both.',
    'Consolidates definition and punishment inside Section 316; sub-section (2) increases the maximum imprisonment ceiling for ordinary criminal breach of trust up to 5 years, or fine, or both.',
    'Numbering shifted 406 → 316(2); maximum prison term raised from 3 years to 5 years and definition folded into Sec 316.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20316%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 406 IPC Section 316 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 498A IPC',
    'Sec 85 BNS',
    'Cruelty by husband or relatives',
    'Punishes a husband or relative subjecting a woman to cruelty (willful conduct likely to drive her to suicide/grave injury, or unlawful dowry harassment) with up to 3 years and fine.',
    'Retains the offence and up to 3-year imprisonment plus fine in Section 85, while placing the definition of "cruelty" in a separate adjacent section (Section 86 BNS).',
    'Numbering shifted 498A → 85; definition of cruelty is carved out cleanly into Section 86 BNS.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%2085%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 498A IPC Section 85 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 506 IPC',
    'Sec 351 BNS',
    'Criminal intimidation',
    'Punishes criminal intimidation (defined in Sec 503 IPC) with up to 2 years/fine, and aggravated threats (death, grievous hurt, property destruction) with up to 7 years/fine.',
    'Merges definition and punishment in Section 351: sub-section (1) defines criminal intimidation, (2) covers up to 2 years/fine, and (3) covers aggravated threats up to 7 years/fine.',
    'Numbering shifted 506 → 351; consolidates former Sec 503 and Sec 506 into one unified section.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20351%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 506 IPC Section 351 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 34 IPC',
    'Sec 3(5) BNS',
    'Acts done by several persons in furtherance of common intention',
    'When a criminal act is done by several persons in furtherance of the common intention of all, each person is liable as if done by that person alone.',
    'Incorporated verbatim in substance as sub-section (5) of Section 3 BNS general explanations governing joint liability.',
    'Standalone Sec 34 moved into consolidated general explanations as Sec 3(5) BNS.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%203%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 34 IPC common intention BNS 3(5)'
  ),
  (
    'IPC_BNS',
    'Sec 120B IPC',
    'Sec 61(2) BNS',
    'Criminal conspiracy',
    'Punishes parties to a criminal conspiracy for offences punishable with death/life/2+ years in the same manner as abetment; other conspiracies carry up to 6 months, fine, or both.',
    'Combines former Sec 120A (definition) and Sec 120B (punishment) into Section 61; sub-section (2) prescribes abetment-level or up to 6-month punishment accordingly.',
    'Numbering shifted 120B → 61(2); definition and punishment unified in Section 61 BNS.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%2061%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 120B IPC Section 61 BNS'
  ),
  (
    'IPC_BNS',
    'Sec 376 IPC',
    'Sec 64 BNS',
    'Punishment for rape',
    'Prescribes rigorous imprisonment not less than 10 years (extendable to life) and fine for rape, with higher mandatory minimums for aggravated categories.',
    'Retains rigorous imprisonment of not less than 10 years up to life imprisonment and fine in Section 64, reorganizing related sexual offences into Chapter V.',
    'Numbering shifted 376 → 64; reorganized under Chapter V (Offences against Woman and Child).',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%2064%20Bharatiya%20Nyaya%20Sanhita%202023',
    'Section 376 IPC Section 64 BNS'
  ),

  -- CrPC -> BNSS (7)
  (
    'CrPC_BNSS',
    'Sec 482 CrPC',
    'Sec 528 BNSS',
    'Inherent powers of High Court (quashing)',
    'Saving of inherent powers of the High Court to make such orders as may be necessary to give effect to any order under the Code, prevent abuse of the process of any Court, or otherwise secure the ends of justice.',
    'Retains the exact inherent-powers saving clause of High Courts to give effect to orders under the Sanhita, prevent abuse of process of any Court, or otherwise secure the ends of justice.',
    'Numbering shifted 482 → 528; references updated from "Code" to "Sanhita" while preserving settled quashing jurisprudence.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20528%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023',
    'Section 482 CrPC Section 528 BNSS'
  ),
  (
    'CrPC_BNSS',
    'Sec 438 CrPC',
    'Sec 482 BNSS',
    'Anticipatory bail (direction for grant of bail)',
    'Empowers the High Court or Court of Session to direct release on bail in the event of arrest, considering gravity, antecedents, possibility of fleeing, and whether accusations are intended to injure or humiliate; lists statutory conditions.',
    'Retains anticipatory bail power of High Court and Court of Session while streamlining procedural clauses and omitting the older Maharashtra/state-specific provisional sub-clauses previously debated under CrPC.',
    'Numbering shifted 438 → 482; streamlined factors/conditions clause for pre-arrest bail.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20482%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023',
    'Section 438 CrPC anticipatory bail Section 482 BNSS'
  ),
  (
    'CrPC_BNSS',
    'Sec 439 CrPC',
    'Sec 483 BNSS',
    'Special powers of High Court / Sessions Court regarding bail',
    'Grants High Court and Court of Session special powers to direct release on bail, modify or set aside conditions, and re-arrest a person released on bail; mandates notice to Public Prosecutor in specified serious offences.',
    'Preserves special bail and condition-modification powers of High Court and Court of Session, updating cross-referenced serious offences to the corresponding BNS provisions.',
    'Numbering shifted 439 → 483; updated statutory cross-references for mandatory Public Prosecutor notice.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20483%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023',
    'Section 439 CrPC Section 483 BNSS'
  ),
  (
    'CrPC_BNSS',
    'Sec 154 CrPC',
    'Sec 173 BNSS',
    'First Information Report (cognizable offences / Zero FIR / e-FIR)',
    'Requires officer-in-charge of a police station to reduce information of a cognizable offence into writing, read it over, obtain signature, and give a free copy to the informant. No express statutory Zero FIR / electronic communication rule.',
    'Explicitly codifies Zero FIR (regardless of area where offence was committed), electronic FIR (e-FIR) signed within 3 days, and optional 14-day preliminary inquiry with DSP permission for offences punishable 3–7 years.',
    'Numbering shifted 154 → 173; major addition of Zero FIR, e-FIR (3-day signature), and structured 14-day preliminary inquiry.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20173%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023',
    'Section 154 CrPC Section 173 BNSS FIR'
  ),
  (
    'CrPC_BNSS',
    'Sec 156(3) CrPC',
    'Sec 175(3) BNSS',
    'Magistrate direction to order police investigation',
    'Any Magistrate empowered under Sec 190 may order an investigation by a police officer into a cognizable case.',
    'Allows the Magistrate to order investigation only after considering an affidavit-supported application (post refusal under Sec 173(4)), after making necessary inquiry and considering submissions of the police officer.',
    'Numbering shifted 156(3) → 175(3); expressly requires prior Sec 173(4) step, sworn affidavit, and consideration of police officer submissions.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20175%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023',
    'Section 156(3) CrPC Section 175(3) BNSS'
  ),
  (
    'CrPC_BNSS',
    'Sec 125 CrPC',
    'Sec 144 BNSS',
    'Order for maintenance of wives, children and parents',
    'Empowers a Magistrate of the first class to order monthly allowance for maintenance of wife, legitimate/illegitimate children, and father or mother unable to maintain themselves; provides interim maintenance timelines.',
    'Substantively mirrors Section 125 CrPC for maintenance of wives, children, and parents, including interim maintenance within 60 days from service of notice.',
    'Numbering shifted 125 → 144; preserves core maintenance remedy, eligibility, and 60-day interim maintenance direction.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20144%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023',
    'Section 125 CrPC Section 144 BNSS maintenance'
  ),
  (
    'CrPC_BNSS',
    'Sec 173 CrPC',
    'Sec 193 BNSS',
    'Report of police officer on completion of investigation (chargesheet)',
    'Requires forwarding a police report upon completing investigation (chargesheet) with particulars, witness statements, and documents; permits further investigation under sub-section (8).',
    'Permits electronic transmission of the police report, mandates informing the informant/victim of investigation progress within 90 days (including electronically), and requires leave of court for further investigation during trial.',
    'Numbering shifted 173 → 193; adds electronic filing, 90-day victim progress update, and 90-day limit for further investigation during trial unless extended.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20193%20Bharatiya%20Nagarik%20Suraksha%20Sanhita%202023',
    'Section 173 CrPC Section 193 BNSS chargesheet'
  ),

  -- IEA -> BSA (3)
  (
    'IEA_BSA',
    'Sec 65B IEA',
    'Sec 63 BSA',
    'Admissibility of electronic records and certificate',
    'Electronic records printed/copied on optical or magnetic media are deemed documents and admissible subject to a certificate signed by a person in responsible official position identifying the record and device.',
    'Expands scope to semiconductor memory and any communication device (including cloud/servers/smartphones), prescribes a Schedule-format certificate signed by both the person in charge and an expert, and integrates hash-value verification.',
    'Numbering shifted 65B → 63; broadens devices to semiconductor memory/cloud and introduces standardized Schedule certificate with expert sign-off & hash field.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%2063%20Bharatiya%20Sakshya%20Adhiniyam%202023',
    'Section 65B Evidence Act Section 63 BSA'
  ),
  (
    'IEA_BSA',
    'Sec 45 IEA',
    'Sec 39 BSA',
    'Opinions of experts',
    'Makes opinions of persons specially skilled in foreign law, science, art, or identity of handwriting/finger impressions relevant facts; Sec 45A separately covers Examiner of Electronic Evidence.',
    'Combines traditional expert opinions in Sec 39(1) with "any other field" (broadened wording) and expressly places Examiner of Electronic Evidence inside Sec 39(2).',
    'Numbering shifted 45 → 39; adds "any other field" for expert testimony and integrates Examiner of Electronic Evidence (old Sec 45A) into Sec 39(2).',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%2039%20Bharatiya%20Sakshya%20Adhiniyam%202023',
    'Section 45 Evidence Act Section 39 BSA'
  ),
  (
    'IEA_BSA',
    'Sec 113B IEA',
    'Sec 118 BSA',
    'Presumption as to dowry death',
    'When the question is whether a person committed dowry death and it is shown that soon before death the woman was subjected to cruelty/harassment in connection with demand for dowry, the Court shall presume such person caused the dowry death.',
    'Preserves the mandatory statutory presumption ("shall presume") for dowry death where cruelty or harassment in connection with dowry demand occurred soon before death.',
    'Numbering shifted 113B → 118; substantive presumption and "soon before her death" test remain unchanged.',
    'https://www.indiacode.gov.in/search?location=%2F&query=Section%20118%20Bharatiya%20Sakshya%20Adhiniyam%202023',
    'Section 113B Evidence Act Section 118 BSA'
  )
on conflict (domain, legacy_code, new_code) do update set
  subject = excluded.subject,
  legacy_text = excluded.legacy_text,
  new_text = excluded.new_text,
  key_changes = excluded.key_changes,
  india_code_url = excluded.india_code_url,
  kanoon_query = excluded.kanoon_query;
