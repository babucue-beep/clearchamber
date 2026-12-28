import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import { LaunchSplash } from "@/components/LaunchSplash";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F2F0EB",
};

export const metadata: Metadata = {
  title: {
    default: "ClearChamber — Legal Notice Prep & Triage",
    template: "%s · ClearChamber",
  },
  description:
    "Plain-English court notice reader, zero-token jargon detector, interactive next-date checklist, and review-gated brief export. Not a law firm.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F2F0EB] font-sans text-[#0F172A] antialiased">
        <LaunchSplash />
        {children}
      </body>
    </html>
  );
}
