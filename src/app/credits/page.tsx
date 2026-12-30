import type { Metadata } from "next";
import { SourceLink } from "@/components/SourceLink";
import { loadPhotoCredits } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Sources, authors, and licenses for the photos used on IsWhatIs.",
  alternates: { canonical: "https://iswhatis.org/credits" },
};

export default function CreditsPage() {
  const photos = loadPhotoCredits();
  return (
    <main id="main" className="wrap flex flex-1 flex-col gap-8 py-12">
      <section>
        <p className="kicker">Photo credits</p>
        <h1 className="mt-3 max-w-3xl display">Where the pictures come from</h1>
        <p className="lede mt-3">
          These are openly licensed photos of real hardware and a real desk. I resized them,
          converted them to WebP and AVIF, and stripped camera metadata. The original licenses
          still apply to the pictures.
        </p>
      </section>
      <ul className="grid gap-4">
        {photos.map((photo) => (
          <li key={photo.id} className="rounded-2xl border border-line bg-bg-card p-5">
            <h2 className="text-lg font-semibold tracking-tight">{photo.title}</h2>
            <p className="mt-2 text-base leading-7 text-text-secondary">
              Photo by{" "}
              <SourceLink href={photo.authorUrl}>{photo.author}</SourceLink>
              {" · "}
              <SourceLink href={photo.licenseUrl}>{photo.license}</SourceLink>
            </p>
            <p className="mt-1 text-base leading-7 text-text-secondary">
              Source: <SourceLink href={photo.sourceUrl}>{photo.sourceUrl}</SourceLink>
            </p>
            <p className="mt-1 text-sm leading-6 text-muted">{photo.changes}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
