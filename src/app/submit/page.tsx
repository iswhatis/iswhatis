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
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Review queue</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Submit a real run</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Only measured local inference on a named device. Models must be under 10B
        parameters. Every submission is reviewed before it appears on the matcher.
      </p>
      <div className="mt-6 border border-line bg-paper-2 p-4 sm:p-5">
        <SubmitForm />
      </div>
    </main>
  );
}
