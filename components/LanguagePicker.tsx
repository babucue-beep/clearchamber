"use client";

import * as React from "react";
import { Check, ChevronDown, Globe, Search } from "lucide-react";
import {
  COURT_LANGUAGES,
  type CourtLanguage,
  type LanguageGroup,
} from "@/lib/indianLanguages";

interface LanguagePickerProps {
  activeLanguage: CourtLanguage;
  onSelect: (lang: CourtLanguage) => void;
  inverted?: boolean;
}

const GROUP_LABELS: Array<{ group: LanguageGroup; title: string }> = [
  { group: "default", title: "Constitutional Default" },
  { group: "hc_authorized", title: "High Court Authorized (Art. 348(2))" },
  { group: "eighth_schedule", title: "8th Schedule Official Languages (21)" },
];

export function LanguagePicker({
  activeLanguage,
  onSelect,
  inverted = false,
}: LanguagePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COURT_LANGUAGES;
    return COURT_LANGUAGES.filter(
      (lang) =>
        lang.englishName.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q) ||
        lang.script.toLowerCase().includes(q) ||
        lang.courtStatus.toLowerCase().includes(q),
    );
  }, [query]);

  const handleChoose = (lang: CourtLanguage) => {
    onSelect(lang);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select court language"
        className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold leading-none transition ${
          inverted
            ? "border-white/25 bg-[#240812]/80/10 text-white hover:border-[#DFC17E] hover:bg-[#2C0B16]/20"
            : "border-[#F8F4F0]/12 bg-[#240812]/80 text-[#F8F4F0] hover:border-[#E5BE73]/45 hover:bg-[#F8F4F0]/[0.06]"
        }`}
      >
        <Globe
          className={`h-3.5 w-3.5 shrink-0 ${
            inverted ? "text-[#DFC17E]" : "text-[#E5BE73]"
          }`}
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] uppercase tracking-wider">
          {activeLanguage.code}
        </span>
        <span
          className={`hidden sm:inline ${
            inverted ? "text-white/40" : "text-[#E5BE73]/45"
          }`}
        >
          ·
        </span>
        <span className="hidden max-w-[90px] truncate sm:inline">
          {activeLanguage.englishName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
            inverted ? "text-white/75" : "text-[#C8B2B9]"
          } ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Court Language Registry"
          className="absolute right-0 top-full z-50 mt-2 w-[min(320px,calc(100vw-24px))] overflow-hidden rounded-xl border border-[#E5BE73]/30 bg-[#280A14] shadow-[0_12px_36px_rgba(15,23,42,0.14)] sm:w-[340px]"
        >
          <div className="border-b border-[#F8F4F0]/12 bg-[#1C060D]/80 p-2.5">
            <p className="mb-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#C8B2B9]">
              Court Language Registry · 22 + English
            </p>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C8B2B9]" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search language or script..."
                className="w-full rounded-md border border-[#E5BE73]/30 bg-[#280A14] py-1.5 pl-8 pr-2.5 text-xs text-[#F8F4F0] placeholder:text-[#B69BA4]/60 focus:border-[#E5BE73]/45 focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto p-1.5" role="listbox">
            {GROUP_LABELS.map(({ group, title }) => {
              const items = filtered.filter((l) => l.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <p className="px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#7C5B1D]">
                    {title}
                  </p>
                  {items.map((lang) => {
                    const isActive = lang.code === activeLanguage.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => handleChoose(lang)}
                        className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                          isActive
                            ? "bg-[#1B060D] text-[#FFFEF9]"
                            : "text-[#F8F4F0] hover:bg-[#2C0B16]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="text-xs font-semibold">
                              {lang.englishName}
                            </span>
                            <span
                              dir={lang.dir}
                              className={`text-xs ${
                                isActive ? "text-[#DFC17E]" : "text-[#D8C7CB]"
                              }`}
                            >
                              {lang.nativeName}
                            </span>
                            {lang.dir === "rtl" ? (
                              <span
                                className={`rounded px-1 font-mono text-[8.5px] uppercase ${
                                  isActive
                                    ? "bg-[#240812]/80/15 text-white"
                                    : "bg-[#2B0A16]/80 text-[#C8B2B9]"
                                }`}
                              >
                                RTL
                              </span>
                            ) : null}
                          </div>
                          <p
                            className={`mt-0.5 truncate font-mono text-[9.5px] ${
                              isActive ? "text-[#FFFEF9]/75" : "text-[#C8B2B9]"
                            }`}
                          >
                            {lang.courtStatus}
                          </p>
                        </div>
                        {isActive ? (
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DFC17E]" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              );
            })}
            {filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-[#C8B2B9]">
                No matching language found.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
