import type { Metadata, Viewport } from "next";
import "./globals.css";
import Shell, { PwaRegister } from "@/components/Shell";
import { StoreProvider } from "@/lib/store";
import { AiProvider } from "@/components/AiTutor";

export const metadata: Metadata = {
  title: "CodePath — Learn Python & CSS, step by step",
  description:
    "A free, distraction-free path from beginner to advanced in Python and CSS (C++ coming soon): bite-size lessons, line-by-line breakdowns, interactive checklists, an AI tutor and Telegram study reminders.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-180.png",
  },
  appleWebApp: { capable: true, title: "CodePath", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint: applies stored / preferred theme without flash.
const themeInit = `(function(){try{var t=localStorage.getItem('codepath-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <StoreProvider>
          <AiProvider>
            <PwaRegister />
            <Shell>{children}</Shell>
          </AiProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
