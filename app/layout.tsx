import type { Metadata, Viewport } from "next";
import { LaunchSplash } from "@/components/LaunchSplash";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#160508",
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
  const year = new Date().getFullYear() || 2026;
  const appVersion = (process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0").replace(
    /^v/i,
    "",
  );
  const buildSha = process.env.NEXT_PUBLIC_BUILD_SHA || "local";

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
      <body className="flex min-h-screen flex-col bg-[#160508] font-sans text-[#F8F4F0] antialiased">
        <LaunchSplash />
        <div className="flex-1">{children}</div>
        <footer
          data-build-sha={buildSha}
          title={`Build ${buildSha}`}
          className="no-print w-full border-t border-white/10 bg-[#160508] px-6 py-4 text-center font-mono text-xs tracking-wide text-[#F8F4F0]/60"
        >
          © {year} Bob-Labs · v{appVersion}
        </footer>
      </body>
    </html>
  );
}
