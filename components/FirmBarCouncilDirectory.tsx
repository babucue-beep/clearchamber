"use client";

import * as React from "react";
import { Building, ExternalLink, Search, Shield } from "lucide-react";
import {
  BAR_COMMITTEES,
  BAR_COUNCILS,
  BAR_MEMBERS,
} from "@/lib/barCouncilRegistry";

type RegistryTab = "office-bearers" | "committees" | "directory";

export function FirmBarCouncilDirectory() {
  const [councilId, setCouncilId] = React.useState<string>("bctnp");
  const [activeTab, setActiveTab] = React.useState<RegistryTab>("office-bearers");
  const [query, setQuery] = React.useState("");

  const activeCouncil =
    BAR_COUNCILS.find((c) => c.id === councilId) ?? BAR_COUNCILS[0];

  const qLower = query.trim().toLowerCase();

  const filteredCommittees = React.useMemo(() => {
    return BAR_COMMITTEES.filter((comm) => {
      if (comm.councilId !== councilId) return false;
      if (!qLower) return true;
      return (
        comm.name.toLowerCase().includes(qLower) ||
        comm.mandate.toLowerCase().includes(qLower)
      );
    });
  }, [councilId, qLower]);

  const filteredMembers = React.useMemo(() => {
    const targetCategory =
      activeTab === "office-bearers" ? "office-bearer" : "directory";
    return BAR_MEMBERS.filter((m) => {
      if (m.councilId !== councilId || m.roleCategory !== targetCategory) {
        return false;
      }
      if (!qLower) return true;
      return (
        m.name.toLowerCase().includes(qLower) ||
        m.designation.toLowerCase().includes(qLower) ||
        m.courtOrBar.toLowerCase().includes(qLower) ||
        (m.enrolmentNo ?? "").toLowerCase().includes(qLower)
      );
    });
  }, [councilId, activeTab, qLower]);

  return (
    <section
      aria-label="Bar Council and Committee Registry"
      className="no-print w-full min-w-0 rounded-sm border border-[#B4BCC7] bg-[#FFFEF9] p-4 shadow-sm sm:p-5"
    >
      {/* Firm Registry Navy + Brass Header */}
      <div className="border-b-2 border-[#0F172A] pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7C5B1D]">
              Firm Registry · Institutional Reference
            </p>
            <h2 className="mt-0.5 flex items-center gap-2 font-serif text-xl font-bold text-[#0F172A] sm:text-2xl">
              <Building
                className="h-4 w-4 shrink-0 text-[#B48A3E]"
                aria-hidden="true"
              />
              Bar Council &amp; Committee Registry
            </h2>
          </div>

          {/* Compact Council Switcher */}
          <div className="flex shrink-0 items-center gap-1 rounded-sm border border-[#B4BCC7] bg-[#F5F3EC] p-0.5">
            {BAR_COUNCILS.map((council) => {
              const active = council.id === councilId;
              return (
                <button
                  key={council.id}
                  type="button"
                  onClick={() => {
                    setCouncilId(council.id);
                    setQuery("");
                  }}
                  className={`inline-flex min-h-[32px] shrink-0 items-center justify-center whitespace-nowrap rounded-sm px-2.5 py-1 font-mono text-[10.5px] font-semibold leading-none transition ${
                    active
                      ? "bg-[#0F172A] text-[#FFFEF9] ring-1 ring-[#B48A3E]/60"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {council.shortName}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-2 h-px w-full bg-[#B48A3E]/60" aria-hidden="true" />
        <p className="mt-2 text-xs text-[#475569]">
          <strong className="font-semibold text-[#0F172A]">
            {activeCouncil.name}
          </strong>{" "}
          · {activeCouncil.jurisdiction}
        </p>
      </div>

      {/* Sub-Tabs */}
      <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: "office-bearers", label: "Office Bearers" },
            { id: "committees", label: "Committees" },
            { id: "directory", label: "Directory / Lists" },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex min-h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-sm border px-3 py-1 font-mono text-[10.5px] font-semibold leading-none transition ${
                active
                  ? "border-[#0F172A] bg-[#0F172A] text-[#FFFEF9]"
                  : "border-[#CFD6DF] bg-[#F5F3EC] text-[#475569] hover:border-[#0F172A]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Fast Search Input */}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by name, designation, committee, or enrolment no..."
          className="w-full min-w-0 rounded-sm border border-[#B4BCC7] bg-[#F5F3EC] py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F172A] focus:bg-[#FFFEF9] focus:outline-none"
        />
      </div>

      {/* Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {activeTab === "committees" ? (
          filteredCommittees.length === 0 ? (
            <p className="col-span-full rounded-sm border border-[#CFD6DF] bg-[#F5F3EC] px-4 py-6 text-center text-xs text-[#64748B]">
              No matching committees found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredCommittees.map((comm) => (
              <article
                key={comm.id}
                className="flex w-full min-w-0 flex-col justify-between rounded-sm border border-[#CFD6DF] bg-[#F5F3EC] p-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="break-words font-serif text-lg font-bold text-[#0F172A]">
                      {comm.name}
                    </h3>
                    <span className="shrink-0 rounded-sm border border-[#B48A3E]/55 bg-[#B48A3E]/12 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#7C5B1D]">
                      Committee
                    </span>
                  </div>
                  <p className="mt-1.5 break-words text-xs leading-relaxed text-[#334155]">
                    {comm.mandate}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#CFD6DF] pt-2.5">
                  <span className="rounded-sm border border-[#1E3A8A]/30 bg-[#1E3A8A]/5 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#1E3A8A]">
                    LAST UPDATED: {comm.lastUpdated}
                  </span>
                  <a
                    href={comm.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[32px] items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-[#0F172A]/40 bg-[#FFFEF9] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0F172A] transition hover:bg-[#0F172A] hover:text-[#FFFEF9]"
                  >
                    Official Source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))
          )
        ) : filteredMembers.length === 0 ? (
          <p className="col-span-full rounded-sm border border-[#CFD6DF] bg-[#F5F3EC] px-4 py-6 text-center text-xs text-[#64748B]">
            No matching records found for &ldquo;{query}&rdquo;.
          </p>
        ) : (
          filteredMembers.map((member) => (
            <article
              key={member.id}
              className="flex w-full min-w-0 flex-col justify-between rounded-sm border border-[#CFD6DF] bg-[#F5F3EC] p-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="break-words font-serif text-lg font-bold leading-snug text-[#0F172A]">
                    {member.name}
                  </h3>
                  <span className="shrink-0 rounded-sm border border-[#B48A3E]/55 bg-[#B48A3E]/12 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#7C5B1D]">
                    {member.roleCategory === "office-bearer"
                      ? "Office Bearer"
                      : "Directory"}
                  </span>
                </div>
                <p className="mt-1 break-words text-xs font-medium text-[#1E3A5F]">
                  {member.designation}
                </p>
                <p className="mt-1 break-words text-xs text-[#475569]">
                  {member.courtOrBar}
                </p>
                {member.enrolmentNo ? (
                  <p className="mt-1 font-mono text-[10.5px] text-[#334155]">
                    Enrolment: {member.enrolmentNo}
                  </p>
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#CFD6DF] pt-2.5">
                <span className="rounded-sm border border-[#1E3A8A]/30 bg-[#1E3A8A]/5 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#1E3A8A]">
                  LAST UPDATED: {member.lastUpdated}
                </span>
                <a
                  href={member.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[32px] items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-[#0F172A]/40 bg-[#FFFEF9] px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0F172A] transition hover:bg-[#0F172A] hover:text-[#FFFEF9]"
                >
                  Official Source
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))
        )}
      </div>

      {/* BCI Rule 36 & DPDP Compliance Footer Note */}
      <div className="mt-4 flex items-start gap-2 border-t border-[#CFD6DF] pt-3 text-[10.5px] leading-relaxed text-[#64748B]">
        <Shield
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F172A]"
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold text-[#0F172A]">
            BCI Rule 36 &amp; DPDP Compliance:
          </strong>{" "}
          Read-only institutional reference only; no paid rankings, solicitation,
          or unconsented personal contact details. Rosters must be verified on
          official BCI / BCTNP portals.
        </p>
      </div>
    </section>
  );
}
