"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "#hero", external: false },
  { label: "Case Journey", href: "#journey", external: false },
  { label: "Citizen & Firm", href: "#modes", external: false },
  { label: "Open Full Workspace", href: "/workspace", external: true },
  { label: "Firm Portal", href: "/firm", external: true },
  { label: "RTI Tracker (Citizen)", href: "/rti", external: true },
  { label: "RTI Tracker (Firm)", href: "/firm/rti", external: true },
] as const;

export function FloatingMenuDrawer({
  activeMode,
  onSelectMode,
}: {
  activeMode: "citizen" | "firm";
  onSelectMode: (mode: "citizen" | "firm") => void;
}) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {/* Minimal floating trigger — zero fixed top bar eating vertical space */}
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        className="fixed right-5 top-5 z-50 inline-flex h-12 items-center gap-2.5 rounded-full border border-[#E5BE73]/30 bg-[#230812]/75 px-4 text-xs font-medium uppercase tracking-[0.2em] text-[#F8F4F0] shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-colors hover:border-[#E5BE73]/70 sm:right-8 sm:top-7"
      >
        <Menu className="h-4 w-4 text-[#E5BE73]" aria-hidden="true" />
        <span className="hidden sm:inline">Menu</span>
      </motion.button>

      <AnimatePresence>
        {open ? (
          <>
            {/* Backdrop */}
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-[#0E0307]/70 backdrop-blur-sm"
            />

            {/* Spacious Animated Drawer */}
            <motion.aside
              key="drawer-panel"
              role="dialog"
              aria-modal="true"
              aria-label="ClearChamber navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-md flex-col justify-between border-l border-[#E5BE73]/20 bg-gradient-to-b from-[#2A0915] via-[#1C060E] to-[#130409] p-8 text-[#F8F4F0] shadow-2xl sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E5BE73]">
                    ★ Clear Chamber ★
                  </span>
                  <motion.button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close navigation menu"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F8F4F0]/15 bg-[#F8F4F0]/5 text-[#F8F4F0] transition hover:border-[#E5BE73]/60"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                </div>

                {/* Shared Mode Toggle inside drawer */}
                <div className="mt-10">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D8C7CB]/60">
                    Active View
                  </p>
                  <div className="relative mt-3 inline-flex w-full rounded-full border border-[#F8F4F0]/15 bg-[#F8F4F0]/5 p-1">
                    {(["citizen", "firm"] as const).map((mode) => {
                      const active = activeMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            onSelectMode(mode);
                            setOpen(false);
                          }}
                          className={`relative z-10 flex-1 rounded-full py-2.5 text-xs font-medium tracking-wide transition-colors ${
                            active ? "text-[#1A050C]" : "text-[#F8F4F0]/75 hover:text-[#F8F4F0]"
                          }`}
                        >
                          {active ? (
                            <motion.span
                              layoutId="drawer-mode-pill"
                              transition={{ type: "spring", stiffness: 360, damping: 30 }}
                              className="absolute inset-0 -z-10 rounded-full bg-[#E5BE73]"
                            />
                          ) : null}
                          {mode === "citizen" ? "Citizen Mode" : "Firm Mode"}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Navigation Links */}
                <nav className="mt-12 space-y-2" aria-label="Primary">
                  {NAV_ITEMS.map((item, idx) => (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 * idx + 0.08, duration: 0.35 }}
                    >
                      {item.external ? (
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="group flex items-center justify-between border-b border-[#F8F4F0]/10 py-4 font-serif text-2xl font-medium text-[#F8F4F0] transition-colors hover:text-[#E5BE73]"
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight
                            className="h-5 w-5 text-[#E5BE73]/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#E5BE73]"
                            aria-hidden="true"
                          />
                        </Link>
                      ) : (
                        <a
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="group flex items-center justify-between border-b border-[#F8F4F0]/10 py-4 font-serif text-2xl font-medium text-[#F8F4F0] transition-colors hover:text-[#E5BE73]"
                        >
                          <span>{item.label}</span>
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#D8C7CB]/40 group-hover:text-[#E5BE73]">
                            0{idx + 1}
                          </span>
                        </a>
                      )}
                    </motion.div>
                  ))}
                </nav>
              </div>

              <div className="border-t border-[#F8F4F0]/10 pt-6">
                <p className="text-xs leading-relaxed text-[#D8C7CB]/70">
                  ClearChamber is a legal preparation &amp; simulation workspace — not a law firm. Always confirm dates against the official court cause list.
                </p>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
