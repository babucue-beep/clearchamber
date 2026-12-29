"use client";

import * as React from "react";
import { Building, ExternalLink, Search, Shield } from "lucide-react";
import {
  BAR_COMMITTEES,
  BAR_COUNCILS,
  BAR_MEMBERS,
} from "@/lib/barCouncilRegistry";
import { BarCouncilRadialMeter } from "@/components/ProvakilGraphicPanels";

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
      className="no-print w-full min-w-0 rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/80 p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F8F4F0]/12 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <BarCouncilRadialMeter size={46} />
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E5BE73]">
              Institutional Reference
            </p>
            <h2 className="mt-0.5 flex items-center gap-2 text-lg font-semibold text-[#F8F4F0]">
              <Building
                className="h-4 w-4 shrink-0 text-[#E5BE73]"
                aria-hidden="true"
              />
              Bar Council &amp; Committee Registry
            </h2>
          </div>
        </div>

        {/* Council Switcher */}
        <div className="flex shrink-0 items-center gap-1 rounded-lg border border-[#F8F4F0]/12 bg-[#1C060D]/80 p-1">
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
                className={`inline-flex min-h-[32px] shrink-0 items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium leading-none transition ${
                  active
                    ? "bg-[#E5BE73] text-[#19050C]"
                    : "text-[#D8C7CB] hover:text-[#F8F4F0]"
                }`}
              >
                {council.shortName}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-xs text-[#D8C7CB]">
        <strong className="font-semibold text-[#F8F4F0]">
          {activeCouncil.name}
        </strong>{" "}
        · {activeCouncil.jurisdiction}
      </p>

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
              className={`inline-flex min-h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border px-3 py-1 text-xs font-medium leading-none transition ${
                active
                  ? "border-[#E5BE73]/55 bg-[#E5BE73]/12 text-[#E5BE73]"
                  : "border-[#F8F4F0]/12 bg-[#1C060D]/80 text-[#D8C7CB] hover:border-[#E5BE73]/60"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Fast Search Input */}
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8B2B9]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by name, designation, committee, or enrolment no..."
          className="w-full min-w-0 rounded-lg border border-[#F8F4F0]/12 bg-[#1C060D]/80 py-2 pl-9 pr-3 text-sm text-[#F8F4F0] placeholder:text-[#B69BA4]/60 focus:border-[#E5BE73] focus:bg-[#240812]/80 focus:outline-none focus:ring-2 focus:ring-[#E5BE73]/40/15"
        />
      </div>

      {/* Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {activeTab === "committees" ? (
          filteredCommittees.length === 0 ? (
            <p className="col-span-full rounded-xl border border-[#F8F4F0]/12 bg-[#1C060D]/80 px-4 py-6 text-center text-xs text-[#C8B2B9]">
              No matching committees found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredCommittees.map((comm) => (
              <article
                key={comm.id}
                className="flex w-full min-w-0 flex-col justify-between rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/80 p-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="break-words text-sm font-semibold text-[#F8F4F0]">
                      {comm.name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-[#E5BE73]/12 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#E5BE73]">
                      Committee
                    </span>
                  </div>
                  <p className="mt-1.5 break-words text-xs leading-relaxed text-[#D8C7CB]">
                    {comm.mandate}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F8F4F0]/12 pt-2.5">
                  <span className="rounded-full bg-[#10B981]/14 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#6EE7B7]">
                    LAST UPDATED: {comm.lastUpdated}
                  </span>
                  <a
                    href={comm.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[32px] items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#F8F4F0]/12 bg-[#240812]/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#F8F4F0] transition hover:border-[#E5BE73]/60 hover:text-[#E5BE73]"
                  >
                    Official Source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))
          )
        ) : filteredMembers.length === 0 ? (
          <p className="col-span-full rounded-xl border border-[#F8F4F0]/12 bg-[#1C060D]/80 px-4 py-6 text-center text-xs text-[#C8B2B9]">
            No matching records found for &ldquo;{query}&rdquo;.
          </p>
        ) : (
          filteredMembers.map((member) => (
            <article
              key={member.id}
              className="flex w-full min-w-0 flex-col justify-between rounded-xl border border-[#F8F4F0]/12 bg-[#240812]/80 p-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="break-words text-sm font-semibold leading-snug text-[#F8F4F0]">
                    {member.name}
                  </h3>
                  <span className="shrink-0 rounded-full bg-[#E5BE73]/12 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#E5BE73]">
                    {member.roleCategory === "office-bearer"
                      ? "Office Bearer"
                      : "Directory"}
                  </span>
                </div>
                <p className="mt-1 break-words text-xs font-medium text-[#E5BE73]">
                  {member.designation}
                </p>
                <p className="mt-1 break-words text-xs text-[#D8C7CB]">
                  {member.courtOrBar}
                </p>
                {member.enrolmentNo ? (
                  <p className="mt-1 font-mono text-[10.5px] text-[#D8C7CB]">
                    Enrolment: {member.enrolmentNo}
                  </p>
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F8F4F0]/12 pt-2.5">
                <span className="rounded-full bg-[#10B981]/14 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[#6EE7B7]">
                  LAST UPDATED: {member.lastUpdated}
                </span>
                <a
                  href={member.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[32px] items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-[#F8F4F0]/12 bg-[#240812]/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#F8F4F0] transition hover:border-[#E5BE73]/60 hover:text-[#E5BE73]"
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
      <div className="mt-4 flex items-start gap-2 border-t border-[#F8F4F0]/12 pt-3 text-[11px] leading-relaxed text-[#C8B2B9]">
        <Shield
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5BE73]"
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold text-[#F8F4F0]">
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
