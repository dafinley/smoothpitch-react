import type { Metadata } from "next";
import { Sora, Space_Grotesk } from "next/font/google";

import { StoreProvider } from "@/components/store-provider";

import "./globals.css";

const themeInitializationScript = `
(() => {
  try {
    const storageKey = "smoothpitch-theme";
    const stored = window.localStorage.getItem(storageKey);
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const theme = stored === "dark" || stored === "light" ? stored : system;
    document.documentElement.dataset.theme = theme;
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();
`;

const displayFont = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const bodyFont = Sora({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SmoothPitch Studio",
  description:
    "Startup-focused pitch deck visual refinement studio with prompt templates, context-aware generation, and provider-ready architecture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitializationScript }}
        />
      </head>
      <body
        className={`${displayFont.variable} ${bodyFont.variable} app-bg antialiased`}
      >
        <div className="ambient-grid" aria-hidden="true" />
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
