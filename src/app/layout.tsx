import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { Suspense } from "react";
import { PageviewTracker } from "@/components/PageviewTracker";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SponsorBar } from "@/components/SponsorBar";
import { getActiveSponsor } from "@/lib/data";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://iswhatis.org"),
  title: {
    default: "IsWhatIs — Real local LLM speeds on real hardware",
    template: "%s · IsWhatIs",
  },
  description:
    "Real local LLM speeds on real hardware. No hype—just what actually runs. A sourced benchmark database for models under 10B parameters.",
  alternates: {
    canonical: "https://iswhatis.org",
  },
  openGraph: {
    title: "IsWhatIs — Real local LLM speeds on real hardware",
    description:
      "Real local LLM speeds on real hardware. No hype—just what actually runs.",
    url: "https://iswhatis.org",
    siteName: "IsWhatIs",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "IsWhatIs — Real local LLM speeds on real hardware",
    description:
      "Real local LLM speeds on real hardware. No hype—just what actually runs.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-bg text-text">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Suspense fallback={null}>
          <PageviewTracker />
        </Suspense>
        <Suspense fallback={<SponsorBar sponsor={null} />}>
          <LiveSponsorBar />
        </Suspense>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}

async function LiveSponsorBar() {
  const sponsor = await getActiveSponsor();
  return <SponsorBar sponsor={sponsor} />;
}
