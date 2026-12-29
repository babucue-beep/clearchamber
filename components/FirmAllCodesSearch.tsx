"use client";

import * as React from "react";
import { ExternalLink, Scale, Search } from "lucide-react";
import {
  ALL_CODES_FILTERS,
  searchAllCodes,
  type AllCodesFamily,
  type AllCodeRecord,
} from "@/lib/allCodesSearch";
import {
  findStatuteMapping,
  type StatuteMapping,
} from "@/lib/statuteMappings";
import {
  StatuteReaderDrawer,
  type ReaderDrawerTab,
} from "@/components/StatuteReaderDrawer";

export function FirmAllCodesSearch({
  externalFamily,
  externalQuery,
}: {
  externalFamily?: "ALL" | AllCodesFamily;
  externalQuery?: string;
} = {}) {
  const [query, setQuery] = React.useState(externalQuery ?? "");
  const [family, setFamily] = React.useState<"ALL" | AllCodesFamily>(
    externalFamily ?? "ALL",
  );
  const [browseAll, setBrowseAll] = React.useState(true);
  const [readerEntry, setReaderEntry] = React.useState<StatuteMapping | null>(null);
  const [readerTab, setReaderTab] = React.useState<ReaderDrawerTab>("compare");

  const openRecordDrawer = (rec: AllCodeRecord, tab: ReaderDrawerTab) => {
    const matched = findStatuteMapping(rec.primaryLabel, rec.equivalentLabel);
    const domain =
      rec.family === "BNSS / CrPC"
        ? "CrPC_BNSS"
        : rec.family === "BSA / IEA"
          ? "IEA_BSA"
          : "IPC_BNS";

    const fallback: StatuteMapping = {
      domain,
      legacy_code: rec.primaryLabel,
      new_code: rec.equivalentLabel || rec.family,
      subject: rec.subject,
      legacy_text: rec.caseSynopsis,
      new_text:
        matched?.new_text ||
        `${rec.caseSynopsis} (Verify current statutory wording on India Code.)`,
      key_changes:
        matched?.key_changes || `Mapped under ${rec.family} · ${rec.courtTag}.`,
      india_code_url: rec.indiaCodeUrl,
      kanoon_query: `${rec.primaryLabel} ${rec.equivalentLabel ?? ""} ${rec.subject}`.trim(),
    };

    setReaderEntry(matched ?? fallback);
    setReaderTab(tab);
  };

  React.useEffect(() => {
    if (externalFamily !== undefined) {
      setFamily(externalFamily);
      setBrowseAll(true);
    }
  }, [externalFamily]);

  React.useEffect(() => {
    if (externalQuery !== undefined) {
      setQuery(externalQuery);
      setBrowseAll(true);
    }
  }, [externalQuery]);

  const hasActiveFilter = query.trim().length > 0 || family !== "ALL";
  const showResults = hasActiveFilter || browseAll;

  const results = React.useMemo(
    () => (showResults ? searchAllCodes(query, family) : []),
    [query, family, showResults],
  );

  return (
    <section
      aria-label="All-Codes Section Search"
      className="no-print w-full min-w-0 rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/80 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F8F4F0]/12 pb-3.5">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E5BE73]">
            Unified Statutory Lookup
          </p>
          <h2 className="mt-0.5 flex items-center gap-2 text-lg font-semibold text-[#F8F4F0]">
            <Scale className="h-4 w-4 shrink-0 text-[#E5BE73]" aria-hidden="true" />
            All-Codes Section Search
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-[#E5BE73]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#E5BE73]">
            {results.length} {results.length === 1 ? "result" : "results"}
          </span>
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFamily("ALL");
              }}
              className="inline-flex min-h-[32px] items-center justify-center whitespace-nowrap rounded-lg border border-[#F8F4F0]/12 bg-[#240812]/80 px-2.5 py-1 text-[11px] font-medium text-[#D8C7CB] transition hover:border-[#E5BE73]/60 hover:text-[#E5BE73]"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {/* Fast Single Search Input */}
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8B2B9]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search section or keyword (e.g. 420, 482, 65B, 138, O7R11, 07R11, bail)..."
          className="w-full rounded-lg border border-[#F8F4F0]/12 bg-[#1C060D]/80 py-2.5 pl-9 pr-3 text-sm text-[#F8F4F0] placeholder:text-[#B69BA4]/60 focus:border-[#E5BE73] focus:bg-[#240812]/80 focus:outline-none focus:ring-2 focus:ring-[#E5BE73]/40/15"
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
              className={`inline-flex min-h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border px-3 py-1 text-xs font-medium leading-none transition ${
                active
                  ? "border-[#E5BE73]/55 bg-[#E5BE73] text-[#19050C]"
                  : "border-[#F8F4F0]/12 bg-[#1C060D]/80 text-[#D8C7CB] hover:border-[#E5BE73]/60 hover:text-[#E5BE73]"
              }`}
            >
              {fam === "ALL" ? "All" : fam}
            </button>
          );
        })}
      </div>

      {results.length === 0 ? (
        <div className="mt-4 rounded-xl border border-[#F8F4F0]/12 bg-[#1C060D]/80 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-[#F8F4F0]">
            No matching section found — try 420, 482, 138, 226, or &apos;bail&apos;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFamily("ALL");
            }}
            className="mt-3 inline-flex min-h-[36px] items-center justify-center whitespace-nowrap rounded-lg border border-[#F8F4F0]/12 bg-[#240812]/80 px-3 py-1.5 text-xs font-semibold text-[#F8F4F0] hover:border-[#E5BE73]/60"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {results.map((rec) => (
            <article
              key={rec.id}
              className="flex w-full min-w-0 flex-col justify-between rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/80 p-4 transition hover:border-[#E5BE73]/60/50"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-semibold">
                    <span className="rounded-md bg-[#E5BE73] px-2 py-0.5 text-[#19050C]">
                      {rec.primaryLabel}
                    </span>
                    {rec.equivalentLabel ? (
                      <>
                        <span className="text-[#B69BA4]">↔</span>
                        <span className="rounded-md bg-[#E5BE73]/12 px-2 py-0.5 text-[#E5BE73]">
                          {rec.equivalentLabel}
                        </span>
                      </>
                    ) : null}
                  </div>
                  <span className="rounded-full bg-[#1C060D]/80 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#D8C7CB]">
                    {rec.family}
                  </span>
                </div>

                <h3 className="mt-2.5 break-words text-sm font-semibold leading-snug text-[#F8F4F0]">
                  {rec.subject}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider">
                  <span className="rounded-full bg-[#10B981]/14 px-2 py-0.5 font-semibold text-[#6EE7B7]">
                    LAST UPDATED: {rec.lastUpdated}
                  </span>
                  <span className="rounded-full bg-[#1C060D]/80 px-2 py-0.5 font-medium text-[#D8C7CB]">
                    {rec.courtTag}
                  </span>
                </div>

                <p className="mt-2.5 break-words text-xs leading-relaxed text-[#D8C7CB]">
                  {rec.caseSynopsis}
                </p>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2 border-t border-[#F8F4F0]/12 pt-3">
                <button
                  type="button"
                  onClick={() => openRecordDrawer(rec, "compare")}
                  className="inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#F8F4F0]/12 bg-[#240812]/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#F8F4F0] transition hover:border-[#E5BE73]/60 hover:text-[#E5BE73]"
                >
                  Compare Law
                </button>
                <button
                  type="button"
                  onClick={() => openRecordDrawer(rec, "precedents")}
                  className="inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-[#E5BE73]/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#E5BE73] transition hover:bg-[#E5BE73] hover:text-[#19050C]"
                >
                  Indian Kanoon
                </button>
                <a
                  href={rec.indiaCodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1 font-mono text-[10px] font-medium text-[#C8B2B9] transition hover:text-[#FCE5B2]"
                >
                  India Code
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-4 border-t border-[#F8F4F0]/12 pt-3 text-[11px] leading-relaxed text-[#C8B2B9]">
        Synopses are concise statutory/practice summaries only—no verbatim Bare
        Act text or unverified citations are generated. Always verify official
        text on India Code and current precedent on Indian Kanoon before filing.
      </p>

      <StatuteReaderDrawer
        entry={readerEntry}
        initialTab={readerTab}
        onClose={() => setReaderEntry(null)}
      />
    </section>
  );
}
