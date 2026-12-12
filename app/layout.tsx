import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/Reveal";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/content/site";
import "./globals.css";

// Self-hosted (latin subset from Google Fonts, OFL), so the build never fetches fonts.
const sans = localFont({ src: "./fonts/schibsted-grotesk-latin.woff2", weight: "400 700", variable: "--font-schibsted" });
const mono = localFont({ src: "./fonts/ibm-plex-mono-400-latin.woff2", weight: "400", variable: "--font-plex-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: "%s | Evora Studio" },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  // Versioned so browsers drop the old cached Next.js icon (Brief 11); bump ?v when an icon changes.
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "48x48" },
      { url: "/icon.svg?v=2", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png?v=2",
  },
  // Search Console meta tag: the owner adds the value here (ARD §4), e.g. verification: { google: "…" }.
};

export const viewport: Viewport = { themeColor: "#f7f7f3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Reveal styles only hide content once JS is known to run. Reload opens at the top (Brief 11):
            no browser restore, and a #hash left from in-page navigation is dropped so it cannot jump.
            A #hash on a first visit still scrolls to its section. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');history.scrollRestoration='manual';if(performance.getEntriesByType('navigation')[0]?.type==='reload'&&location.hash)history.replaceState(history.state,'',location.pathname+location.search)" }} />
      </head>
      <body>
        <a href="#main" className="t-label sr-only z-[60] bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <RevealObserver />
        <SmoothScroll />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
