"use client";

import * as React from "react";
import { ExternalLink, Scale, Search } from "lucide-react";
import {
  ALL_CODES_FILTERS,
  searchAllCodes,
  type AllCodesFamily,
} from "@/lib/allCodesSearch";

export function FirmAllCodesSearch() {
  const [query, setQuery] = React.useState("");
  const [family, setFamily] = React.useState<"ALL" | AllCodesFamily>("ALL");
  const [browseAll, setBrowseAll] = React.useState(false);

  const hasActiveFilter = query.trim().length > 0 || family !== "ALL";
  const showResults = hasActiveFilter || browseAll;

  const results = React.useMemo(
    () => (showResults ? searchAllCodes(query, family) : []),
    [query, family, showResults],
  );

  return (
    <section
      aria-label="All-Codes Section Search"
      className="no-print w-full min-w-0 rounded-sm border border-[#B4BCC7] bg-[#FFFEF9] p-4 shadow-sm sm:p-5"
    >
      {/* Navy Header with Brass Hairline Rule */}
      <div className="border-b-2 border-[#0F172A] pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7C5B1D]">
              Firm Registry · Unified Lookup
            </p>
            <h2 className="mt-0.5 flex items-center gap-2 font-serif text-xl font-bold text-[#0F172A] sm:text-2xl">
              <Scale className="h-4 w-4 shrink-0 text-[#B48A3E]" aria-hidden="true" />
              All-Codes Section Search
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {showResults ? (
              <span className="rounded-sm border border-[#B48A3E]/55 bg-[#B48A3E]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7C5B1D]">
                {results.length} {results.length === 1 ? "result" : "results"}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => {
                if (hasActiveFilter) {
                  setQuery("");
                  setFamily("ALL");
                  setBrowseAll(false);
                } else {
                  setBrowseAll((prev) => !prev);
                }
              }}
              className="inline-flex min-h-[32px] items-center justify-center whitespace-nowrap rounded-sm border border-[#B4BCC7] bg-[#F5F3EC] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F172A] transition hover:border-[#0F172A]"
            >
              {hasActiveFilter
                ? "Clear"
                : browseAll
                  ? "Collapse"
                  : "Browse All"}
            </button>
          </div>
        </div>
        <div className="mt-2 h-px w-full bg-[#B48A3E]/60" aria-hidden="true" />
      </div>

      {/* Fast Single Search Input */}
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search section or keyword (e.g. 420, 482, 65B, 138, O7R11, 07R11, bail)..."
          className="w-full rounded-sm border border-[#B4BCC7] bg-[#F5F3EC] py-2.5 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
        />
      </div>

      {/* Single-Line Filter Chips */}
      <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {ALL_CODES_FILTERS.map((fam) => {
          const active = family === fam;
          return (
            <button
              key={fam}
              type="button"
              onClick={() => setFamily(fam)}
              className={`inline-flex min-h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-sm border px-3 py-1 font-mono text-[10.5px] font-semibold leading-none transition ${
                active
                  ? "border-[#0F172A] bg-[#0F172A] text-[#FFFEF9] ring-1 ring-[#B48A3E]/60"
                  : "border-[#CFD6DF] bg-[#F5F3EC] text-[#475569] hover:border-[#0F172A] hover:text-[#0F172A]"
              }`}
            >
              {fam === "ALL" ? "All" : fam}
            </button>
          );
        })}
      </div>

      {/* Results (Collapsed when empty on mobile so notice box stays high) */}
      {!showResults ? (
        <p className="mt-2.5 text-[11px] text-[#64748B]">
          Type a section (e.g., <span className="font-mono font-semibold text-[#0F172A]">420</span>,{" "}
          <span className="font-mono font-semibold text-[#0F172A]">482</span>,{" "}
          <span className="font-mono font-semibold text-[#0F172A]">07R11</span> /{" "}
          <span className="font-mono font-semibold text-[#0F172A]">O7R11</span>) or tap a chip above to expand matching cards.
        </p>
      ) : results.length === 0 ? (
        <div className="mt-4 rounded-sm border border-[#CFD6DF] bg-[#F5F3EC] px-4 py-7 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No matching section found — try 420, 482, 138, 226, or &apos;bail&apos;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFamily("ALL");
            }}
            className="mt-3 inline-flex min-h-[36px] items-center justify-center whitespace-nowrap rounded-sm border border-[#0F172A] bg-[#FFFEF9] px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {results.map((rec) => (
            <article
              key={rec.id}
              className="flex w-full min-w-0 flex-col justify-between rounded-sm border border-[#CFD6DF] bg-[#F5F3EC] p-4 transition hover:border-[#0F172A]"
            >
              <div className="min-w-0">
                {/* Section Mapping + Act Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-bold">
                    <span className="rounded-sm bg-[#0F172A] px-2 py-0.5 text-[#FFFEF9]">
                      {rec.primaryLabel}
                    </span>
                    {rec.equivalentLabel ? (
                      <>
                        <span className="text-[#64748B]">↔</span>
                        <span className="rounded-sm border border-[#B48A3E]/55 bg-[#B48A3E]/12 px-2 py-0.5 text-[#7C5B1D]">
                          {rec.equivalentLabel}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <span className="rounded-sm border border-[#CFD6DF] bg-[#FFFEF9] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#475569]">
                    {rec.family}
                  </span>
                </div>

                {/* Subject */}
                <h3 className="mt-2 break-words font-serif text-lg font-bold leading-snug text-[#0F172A]">
                  {rec.subject}
                </h3>

                {/* Last Updated Stamp + Court / Bench Tag */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider">
                  <span className="rounded-sm border border-[#1E3A8A]/35 bg-[#1E3A8A]/5 px-1.5 py-0.5 font-semibold text-[#1E3A8A]">
                    LAST UPDATED: {rec.lastUpdated}
                  </span>
                  <span className="rounded-sm border border-[#0F172A]/20 bg-[#FFFEF9] px-1.5 py-0.5 font-medium text-[#334155]">
                    {rec.courtTag}
                  </span>
                </div>

                {/* Case Synopsis */}
                <p className="mt-2.5 break-words text-xs leading-relaxed text-[#334155]">
                  {rec.caseSynopsis}
                </p>
              </div>

              {/* Official Verification Links */}
              <div className="mt-3.5 flex flex-wrap gap-2 border-t border-[#CFD6DF] pt-3">
                <a
                  href={rec.indiaCodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-[#B4BCC7] bg-[#FFFEF9] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0F172A] transition hover:border-[#0F172A]"
                >
                  India Code
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={rec.kanoonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-[#0F172A]/40 bg-[#0F172A]/5 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0F172A] transition hover:bg-[#0F172A] hover:text-[#FFFEF9]"
                >
                  Indian Kanoon
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {showResults ? (
        <p className="mt-4 border-t border-[#CFD6DF] pt-3 text-[10.5px] leading-relaxed text-[#64748B]">
          Synopses are concise statutory/practice summaries only—no verbatim Bare
          Act text or unverified citations are generated. Always verify official
          text on India Code and current precedent on Indian Kanoon before filing.
        </p>
      ) : null}
    </section>
  );
}
