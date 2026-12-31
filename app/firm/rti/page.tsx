import type { Metadata } from "next";
import { ClearChamberApp } from "@/components/ClearChamberApp";

export const metadata: Metadata = {
  title: "ClearChamber Firm — RTI Tracker & Drafter",
  description:
    "Firm workspace for Right to Information Act, 2005 applications, statutory deadlines, postal receipts, PIO replies, and First/Second Appeals.",
};

export default function FirmRtiPage() {
  return <ClearChamberApp initialMode="b2b_firm" initialView="rti" />;
}
