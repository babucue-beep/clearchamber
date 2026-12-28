export type LanguageGroup = "default" | "hc_authorized" | "eighth_schedule";

export interface CourtLanguage {
  code: string;
  googleCode: string;
  englishName: string;
  nativeName: string;
  script: string;
  dir: "ltr" | "rtl";
  group: LanguageGroup;
  courtStatus: string;
}

export const COURT_LANGUAGES: CourtLanguage[] = [
  // Constitutional Default
  {
    code: "en",
    googleCode: "en",
    englishName: "English",
    nativeName: "English",
    script: "Latin",
    dir: "ltr",
    group: "default",
    courtStatus: "Art. 348(1) · Supreme Court & All HCs Default",
  },
  // High Court Authorized (Art. 348(2))
  {
    code: "hi",
    googleCode: "hi",
    englishName: "Hindi",
    nativeName: "हिन्दी",
    script: "Devanagari",
    dir: "ltr",
    group: "hc_authorized",
    courtStatus: "Art. 348(2) · Authorized in RJ, UP, MP, BR High Courts",
  },
  // 21 Other Eighth Schedule Official Languages
  {
    code: "as",
    googleCode: "as",
    englishName: "Assamese",
    nativeName: "অসমীয়া",
    script: "Assamese-Bengali",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "bn",
    googleCode: "bn",
    englishName: "Bengali",
    nativeName: "বাংলা",
    script: "Bengali",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "brx",
    googleCode: "bho",
    englishName: "Bodo",
    nativeName: "बर'",
    script: "Devanagari",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "doi",
    googleCode: "doi",
    englishName: "Dogri",
    nativeName: "डोगरी",
    script: "Devanagari",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "gu",
    googleCode: "gu",
    englishName: "Gujarati",
    nativeName: "ગુજરાતી",
    script: "Gujarati",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "kn",
    googleCode: "kn",
    englishName: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "ks",
    googleCode: "ks",
    englishName: "Kashmiri",
    nativeName: "کٲشُر",
    script: "Perso-Arabic",
    dir: "rtl",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "kok",
    googleCode: "gom",
    englishName: "Konkani",
    nativeName: "कोंकणी",
    script: "Devanagari",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "mai",
    googleCode: "mai",
    englishName: "Maithili",
    nativeName: "मैथिली",
    script: "Devanagari",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "ml",
    googleCode: "ml",
    englishName: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "mni",
    googleCode: "mni-Mtei",
    englishName: "Manipuri",
    nativeName: "ꯃꯩꯇꯩꯂꯣନ୍",
    script: "Meitei Mayek",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "mr",
    googleCode: "mr",
    englishName: "Marathi",
    nativeName: "मराठी",
    script: "Devanagari",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "ne",
    googleCode: "ne",
    englishName: "Nepali",
    nativeName: "नेपाली",
    script: "Devanagari",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "or",
    googleCode: "or",
    englishName: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    script: "Odia",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "pa",
    googleCode: "pa",
    englishName: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    script: "Gurmukhi",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "sa",
    googleCode: "sa",
    englishName: "Sanskrit",
    nativeName: "संस्कृतम्",
    script: "Devanagari",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "sat",
    googleCode: "sat",
    englishName: "Santali",
    nativeName: "ᱥᱟᱱᱛᱟᱲᱤ",
    script: "Ol Chiki",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "sd",
    googleCode: "sd",
    englishName: "Sindhi",
    nativeName: "سنڌي / सिन्धी",
    script: "Perso-Arabic / Devanagari",
    dir: "rtl",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "ta",
    googleCode: "ta",
    englishName: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "te",
    googleCode: "te",
    englishName: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    dir: "ltr",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
  {
    code: "ur",
    googleCode: "ur",
    englishName: "Urdu",
    nativeName: "اُردُو",
    script: "Perso-Arabic",
    dir: "rtl",
    group: "eighth_schedule",
    courtStatus: "8th Schedule · State / Subordinate Courts & e-SCR",
  },
];

export const DEFAULT_LANGUAGE_CODE = "en";

export function getCourtLanguage(code: string | null | undefined): CourtLanguage {
  return (
    COURT_LANGUAGES.find((lang) => lang.code === code) ?? COURT_LANGUAGES[0]
  );
}

export interface CoreUiLabels {
  subtitle: string;
  navReader: string;
  navSamples: string;
  navChecklist: string;
  navLaws: string;
  navFirm: string;
  navExport: string;
  loadSample: string;
  analyzeNotice: string;
  analyzing: string;
  clear: string;
  disclaimerPrefix: string;
  disclaimerBody: string;
}

const UI_LABELS_EN: CoreUiLabels = {
  subtitle: "LEGAL NOTICE PREP",
  navReader: "Notice Reader",
  navSamples: "Sample Notices",
  navChecklist: "Next-Date Checklist",
  navLaws: "Law Reference",
  navFirm: "Firm Mode",
  navExport: "Review-Gated Export",
  loadSample: "Load Sample",
  analyzeNotice: "Analyze Notice",
  analyzing: "Analyzing...",
  clear: "Clear",
  disclaimerPrefix: "Legal Disclaimer:",
  disclaimerBody:
    "ClearChamber provides plain-English notice preparation and workflow assistance only—not legal advice. Outputs should be reviewed by a qualified advocate before court filing.",
};

const UI_LABELS_HI: CoreUiLabels = {
  subtitle: "विधिक नोटिस तैयारी",
  navReader: "नोटिस रीडर",
  navSamples: "नमूना नोटिस",
  navChecklist: "अगली तिथि सूची",
  navLaws: "कानून संदर्भ",
  navFirm: "फर्म मोड",
  navExport: "समीक्षा निर्यात",
  loadSample: "नमूना लोड करें",
  analyzeNotice: "नोटिस का विश्लेषण करें",
  analyzing: "विश्लेषण जारी...",
  clear: "साफ़ करें",
  disclaimerPrefix: "कानूनी अस्वीकरण:",
  disclaimerBody:
    "ClearChamber केवल सरल भाषा में नोटिस तैयारी और कार्यप्रवाह सहायता प्रदान करता है—यह कानूनी सलाह नहीं है। न्यायालय में दाखिल करने से पहले किसी योग्य अधिवक्ता से इसकी समीक्षा कराएँ।",
};

const UI_LABELS_TA: CoreUiLabels = {
  subtitle: "சட்ட அறிவிப்பு தயாரிப்பு",
  navReader: "அறிவிப்பு வாசிப்பான்",
  navSamples: "மாதிரி அறிவிப்புகள்",
  navChecklist: "அடுத்த தேதி பட்டியல்",
  navLaws: "சட்ட குறிப்பு",
  navFirm: "நிறுவன முறை",
  navExport: "மதிப்பாய்வு ஏற்றுமதி",
  loadSample: "மாதிரி ஏற்றவும்",
  analyzeNotice: "அறிவிப்பை பகுப்பாய்வு செய்க",
  analyzing: "பகுப்பாய்வு செய்கிறது...",
  clear: "அழி",
  disclaimerPrefix: "சட்டப் பொறுப்புத்துறப்பு:",
  disclaimerBody:
    "ClearChamber எளிய மொழியில் அறிவிப்பு தயாரிப்பு மற்றும் பணிச்சூழல் உதவியை மட்டுமே வழங்குகிறது—இது சட்ட ஆலோசனை அல்ல. நீதிமன்றத்தில் தாக்கல் செய்வதற்கு முன் தகுதியான வழக்கறிஞரிடம் சரிபார்க்கவும்.",
};

export function getUiLabels(code: string): CoreUiLabels {
  if (code === "hi") return UI_LABELS_HI;
  if (code === "ta") return UI_LABELS_TA;
  return UI_LABELS_EN;
}
