export function GlowBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-ink"
    >
      <div className="glow-blob glow-blob-oxblood -top-32 -left-24 bg-oxblood/45" />
      <div className="glow-blob glow-blob-petrol top-1/4 -right-28 bg-petrol/40" />
      <div className="glow-blob glow-blob-ember -bottom-36 left-1/3 bg-ember/30" />
      <div className="grain pointer-events-none absolute inset-0" />
    </div>
  );
}
