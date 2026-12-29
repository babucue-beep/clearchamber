import type { Metadata, Viewport } from "next";
import { LaunchSplash } from "@/components/LaunchSplash";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#16050B",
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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#16050B] font-sans text-[#F8F4F0] antialiased">
        <LaunchSplash />
        {children}
      </body>
    </html>
  );
}
