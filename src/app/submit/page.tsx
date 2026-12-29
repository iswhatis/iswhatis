import type { Metadata } from "next";
import { SubmitForm } from "@/components/SubmitForm";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Submit a benchmark",
  description:
    "Submit a real local LLM device benchmark for IsWhatIs review. Models must be under 10B parameters.",
  alternates: { canonical: "https://iswhatis.org/submit" },
  openGraph: {
    title: "Share a run you measured",
    description: "Send a local LLM speed you measured on a named device. Models under 10B.",
    url: "https://iswhatis.org/submit",
  },
  twitter: {
    card: "summary_large_image",
    title: "Share a run you measured",
    description: "Send a local LLM speed you measured on a named device. Models under 10B.",
  },
};

export default function SubmitPage() {
  return (
    <main id="main" className="wrap max-w-2xl flex-1 py-12">
      <p className="kicker">From one tinkerer to another</p>
      <h1 className="mt-3 display">Share a run you actually measured</h1>
      <p className="lede mt-3">
        If you ran a local model under 10B on a named device, I would like to see it. Send the
        numbers, the setup, and a source. I review every submission before it shows up on the
        matcher.
      </p>
      <Card className="mt-6 py-5">
        <div className="px-5">
          <SubmitForm />
        </div>
      </Card>
    </main>
  );
}
