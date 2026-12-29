import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function AboutNote() {
  return (
    <Card className="gap-4 py-6">
      <div className="px-5 sm:px-6">
        <p className="kicker">About / why I do this</p>
        <h2 className="mt-2 section-title">A hobby notebook, not a content farm.</h2>
      </div>
      <Separator />
      <div className="max-w-3xl space-y-3 px-5 text-base leading-7 text-text-secondary sm:px-6">
        <p>
          I work in tech and I like running small local models on ordinary hardware. I started
          IsWhatIs because I kept wanting a straight answer: what actually runs on the machine
          in front of me, and how fast?
        </p>
        <p>
          I test what I can myself, collect sourced runs from other people, and share the
          numbers with anyone who likes the same tinkering. No hype, no fake urgency — just
          what I saw, with the device and method written down.
        </p>
      </div>
    </Card>
  );
}
