import type { Metadata } from "next";
import { SubmitForm } from "@/components/SubmitForm";

export const metadata: Metadata = {
  title: "Submit a benchmark",
  description:
    "Submit a real local LLM device benchmark for IsWhatIs review. Models must be under 10B parameters.",
  alternates: { canonical: "https://iswhatis.org/submit" },
};

export default function SubmitPage() {
  return (
    <main id="main" className="wrap max-w-2xl flex-1 py-8">
      <p className="kicker">From one tinkerer to another</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">Share a run you actually measured</h1>
      <p className="lede mt-3">
        If you ran a local model under 10B on a named device, I would like to see it. Send the
        numbers, the setup, and a source. I review every submission before it shows up on the
        matcher.
      </p>
      <div className="card mt-6 p-4 sm:p-5">
        <SubmitForm />
      </div>
    </main>
  );
}
