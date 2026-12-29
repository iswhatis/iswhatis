export function AboutNote() {
  return (
    <section className="card p-4 sm:p-6">
      <p className="kicker">About / why I do this</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight">A hobby notebook, not a content farm.</h2>
      <div className="mt-3 max-w-3xl space-y-3 text-base leading-7 text-text-secondary">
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
    </section>
  );
}
