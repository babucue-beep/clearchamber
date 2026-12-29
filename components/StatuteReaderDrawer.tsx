"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  ExternalLink,
  Scale,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { StatuteMapping } from "@/lib/statuteMappings";

export type ReaderDrawerTab = "compare" | "precedents";

export interface KanoonPrecedentResult {
  title: string;
  citation: string;
  court: string;
  date: string;
  snippet: string;
  url: string;
}

interface KanoonSearchResponse {
  query: string;
  source: "cache" | "live" | "fallback";
  results: KanoonPrecedentResult[];
  external_url: string;
  message?: string | null;
}

export function StatuteReaderDrawer({
  entry,
  initialTab = "compare",
  onClose,
}: {
  entry: StatuteMapping | null;
  initialTab?: ReaderDrawerTab;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = React.useState<ReaderDrawerTab>(initialTab);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [data, setData] = React.useState<KanoonSearchResponse | null>(null);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [entry?.legacy_code, entry?.new_code, initialTab]);

  React.useEffect(() => {
    if (!entry) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [entry, onClose]);

  const fetchPrecedents = React.useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/kanoon/search?q=${encodeURIComponent(query)}`,
        { cache: "no-store" },
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as KanoonSearchResponse;
      setData(json);
    } catch {
      setError("Could not reach the precedent search endpoint. Please retry or open Indian Kanoon directly below.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!entry) {
      setData(null);
      setError(null);
      return;
    }
    if (activeTab === "precedents") {
      void fetchPrecedents(entry.kanoon_query);
    }
  }, [entry, activeTab, fetchPrecedents]);

  const externalKanoonUrl = entry
    ? data?.external_url ||
      `https://indiankanoon.org/search/?formInput=${encodeURIComponent(entry.kanoon_query)}`
    : "https://indiankanoon.org/";

  return (
    <AnimatePresence>
      {entry ? (
        <div
          className="no-print fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={`${entry.legacy_code} to ${entry.new_code} reader`}
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close reader drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B0205]/70 backdrop-blur-sm"
          />

          {/* Right-side Glassmorphic Reader Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 290, damping: 32 }}
            className="fixed inset-y-0 right-0 flex w-full max-w-2xl flex-col border-l border-[#E5BE73]/25 bg-[#160508]/95 text-[#F8F4F0] shadow-[0_0_80px_rgba(0,0,0,0.72)] backdrop-blur-2xl"
          >
            {/* Calm inline header inside drawer */}
            <div className="shrink-0 border-b border-[#F8F4F0]/12 px-5 py-5 sm:px-7">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                    <span className="rounded-full border border-[#E5BE73]/30 bg-[#E5BE73]/12 px-2.5 py-0.5 text-[#E5BE73]">
                      {entry.domain.replace("_", " → ")}
                    </span>
                    <span className="text-[#C8B2B9]">In-App Bare Act Reader</span>
                  </div>
                  <h2 className="mt-2.5 flex flex-wrap items-baseline gap-2 font-serif text-2xl font-semibold tracking-tight text-[#F8F4F0] sm:text-3xl">
                    <span>{entry.legacy_code}</span>
                    <span className="text-[#E5BE73]">↔</span>
                    <span className="text-[#FCE5B2]">{entry.new_code}</span>
                  </h2>
                  <p className="mt-1 text-sm text-[#D8C7CB]">{entry.subject}</p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F8F4F0]/15 bg-[#F8F4F0]/5 text-[#F8F4F0] transition hover:border-[#E5BE73]/60 hover:text-[#E5BE73]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Two-tab switcher with shared layoutId morph */}
              <div
                role="tablist"
                aria-label="Reader drawer views"
                className="relative mt-5 inline-flex rounded-full border border-[#F8F4F0]/15 bg-[#240812]/80 p-1"
              >
                {(
                  [
                    { id: "compare", label: "Compare Law", icon: Scale },
                    { id: "precedents", label: "Live Precedents", icon: Search },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
                        active
                          ? "text-[#19050C]"
                          : "text-[#D8C7CB] hover:text-[#F8F4F0]"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="statute-drawer-tab-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 -z-10 rounded-full bg-[#E5BE73]"
                        />
                      ) : null}
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
              <AnimatePresence mode="wait">
                {activeTab === "compare" ? (
                  <motion.div
                    key="tab-compare"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    {/* Side-by-side Legacy vs New 2023 cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[#F8F4F0]/14 bg-[#240812]/75 p-5">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8B2B9]">
                          Legacy Code
                        </p>
                        <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#F8F4F0]">
                          {entry.legacy_code}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#E5D8DC]">
                          {entry.legacy_text}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#E5BE73]/35 bg-[#2C0B16]/85 p-5">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E5BE73]">
                          New 2023 Law
                        </p>
                        <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#FCE5B2]">
                          {entry.new_code}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#F8F4F0]/95">
                          {entry.new_text}
                        </p>
                      </div>
                    </div>

                    {/* Key Changes highlight */}
                    <div className="rounded-2xl border border-[#E5BE73]/30 bg-[#E5BE73]/10 p-5">
                      <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E5BE73]">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Key Changes</span>
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#F8F4F0]">
                        {entry.key_changes}
                      </p>
                    </div>

                    <p className="flex items-start gap-2 text-xs leading-relaxed text-[#C8B2B9]">
                      <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5BE73]" aria-hidden="true" />
                      <span>
                        Summaries are concise reference notes for instant in-app comparison. Always verify verbatim gazette wording via India Code before citing in a filing.
                      </span>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="tab-precedents"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/70 px-4 py-2.5 text-xs">
                      <span className="font-mono text-[11px] text-[#D8C7CB]">
                        Query: <span className="text-[#FCE5B2]">{entry.kanoon_query}</span>
                      </span>
                      {data?.source ? (
                        <span className="rounded-full border border-[#E5BE73]/30 bg-[#E5BE73]/12 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-[#E5BE73]">
                          {data.source === "cache"
                            ? "Cached · 7d"
                            : data.source === "live"
                              ? "Live API"
                              : "Setup Required"}
                        </span>
                      ) : null}
                    </div>

                    {/* Loading Skeletons */}
                    {loading ? (
                      <div className="space-y-3" aria-label="Loading precedents">
                        {[0, 1, 2].map((idx) => (
                          <div
                            key={idx}
                            className="animate-pulse rounded-2xl border border-[#F8F4F0]/10 bg-[#240812]/60 p-4"
                          >
                            <div className="h-4 w-3/4 rounded bg-[#F8F4F0]/12" />
                            <div className="mt-2.5 h-3 w-1/3 rounded bg-[#E5BE73]/20" />
                            <div className="mt-3 h-3 w-full rounded bg-[#F8F4F0]/10" />
                            <div className="mt-1.5 h-3 w-5/6 rounded bg-[#F8F4F0]/10" />
                          </div>
                        ))}
                      </div>
                    ) : error ? (
                      <div
                        role="alert"
                        className="rounded-2xl border border-[#F43F5E]/35 bg-[#F43F5E]/10 p-5 text-sm text-[#FDA4AF]"
                      >
                        <p className="flex items-start gap-2">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{error}</span>
                        </p>
                      </div>
                    ) : data?.results && data.results.length > 0 ? (
                      <ul className="space-y-3">
                        {data.results.map((item, idx) => (
                          <li
                            key={`${item.url}-${idx}`}
                            className="rounded-2xl border border-[#F8F4F0]/12 bg-[#240812]/75 p-4 transition hover:border-[#E5BE73]/45"
                          >
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group block"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <h3 className="text-sm font-semibold leading-snug text-[#F8F4F0] transition-colors group-hover:text-[#FCE5B2]">
                                  {item.title}
                                </h3>
                                <ExternalLink
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5BE73]/70"
                                  aria-hidden="true"
                                />
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#E5BE73]">
                                <span>{item.citation}</span>
                                {item.date ? (
                                  <>
                                    <span className="text-[#C8B2B9]">·</span>
                                    <span className="text-[#C8B2B9]">{item.date}</span>
                                  </>
                                ) : null}
                              </div>
                              {item.snippet ? (
                                <p className="mt-2.5 text-xs leading-relaxed text-[#D8C7CB]">
                                  {item.snippet}
                                </p>
                              ) : null}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="rounded-2xl border border-[#E5BE73]/25 bg-[#240812]/75 p-5 text-sm leading-relaxed text-[#D8C7CB]">
                        <p>
                          {data?.message ??
                            "No live precedent results were returned for this query."}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Subtle Secondary Verification Footer */}
            <div className="shrink-0 border-t border-[#F8F4F0]/12 bg-[#120308]/90 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-[#C8B2B9]">
                  Verify officially before filing.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={entry.india_code_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F4F0]/18 bg-[#240812] px-3.5 py-1.5 font-mono text-[10.5px] font-medium text-[#F8F4F0] transition hover:border-[#E5BE73]/60 hover:text-[#FCE5B2]"
                  >
                    <span>India Code</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <a
                    href={externalKanoonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E5BE73]/35 bg-[#E5BE73]/12 px-3.5 py-1.5 font-mono text-[10.5px] font-medium text-[#E5BE73] transition hover:bg-[#E5BE73] hover:text-[#19050C]"
                  >
                    <span>Open on Indian Kanoon</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
