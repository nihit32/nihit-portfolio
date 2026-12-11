import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SiteMotion } from "@/components/site-motion";
import { ExperienceGate } from "@/components/experience-gate";
import "./globals.scss";

const spaceGrotesk = localFont({
  src: "../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-space-grotesk",
  display: "swap",
  weight: "300 700",
});

const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

const instrumentSerif = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Nihit Nigam — Product-minded software development",
  description:
    "Nihit Nigam is a Computer Science student at LNCT Bhopal exploring full-stack development, UI/UX, and product-minded engineering. See selected projects and connect.",
  applicationName: "Nihit Nigam Portfolio",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Nihit Nigam Portfolio",
    title: "Nihit Nigam — From signal to shape",
    description:
      "A Computer Science student building practical web experiences with a product-minded approach.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nihit Nigam — From signal to shape",
    description:
      "A Computer Science student building practical web experiences with a product-minded approach.",
  },
  ...(siteUrl
    ? {
        metadataBase: new URL(siteUrl),
        alternates: { canonical: "/" },
      }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080808",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable} ${instrumentSerif.variable}`}>
      <body>
        <ExperienceGate>
          <a className="skipLink" href="#main-content">
            Skip to content
          </a>
          <SiteMotion>{children}</SiteMotion>
        </ExperienceGate>
      </body>
    </html>
  );
}
