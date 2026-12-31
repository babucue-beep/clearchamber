import type { Metadata } from "next";
import { ClearChamberApp } from "@/components/ClearChamberApp";

export const metadata: Metadata = {
  title: "ClearChamber — RTI Tracker & Drafter",
  description:
    "Right to Information Act, 2005 — plain-language English & Tamil RTI drafting, statutory deadlines (30 days / 48 hours / appeals), postal receipts, and PIO reply tracking.",
};

export default function RtiPage() {
  return <ClearChamberApp initialMode="b2c_citizen" initialView="rti" />;
}
