import { SitePhoto } from "@/components/SitePhoto";
import { Card } from "@/components/ui/card";
import { SITE_PHOTOS } from "@/data/site-photos";

export function AboutNote() {
  return (
    <Card className="gap-4 py-6">
      <div className="grid gap-6 px-5 sm:px-6 lg:grid-cols-2">
        <div>
          <p className="kicker">About / why I do this</p>
          <h2 className="mt-2 section-title">Why I keep this notebook</h2>
          <div className="mt-3 space-y-3 text-base leading-7 text-text-secondary">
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
          <div className="mt-4 rounded-2xl border border-line bg-bg-elevated p-4 text-base leading-7 text-text-secondary">
            <p className="font-semibold text-text">What you will find here</p>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>My own runs, starting with a 2018 Mac mini and no GPU.</li>
              <li>Sourced speeds from other people, with the device named.</li>
              <li>Head-to-heads that say who won, and by how much.</li>
              <li>Plain-English notes when a score or a file format needs a translation.</li>
              <li>The method beside the numbers, so you can see how a run was done.</li>
            </ul>
          </div>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-line">
          <SitePhoto
            photo={SITE_PHOTOS.deskSetup}
            sizes="(max-width: 1023px) 100vw, 520px"
            className="about-photo"
          />
        </figure>
      </div>
    </Card>
  );
}
