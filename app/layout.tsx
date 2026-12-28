import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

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
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F4F6F9] font-sans text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
