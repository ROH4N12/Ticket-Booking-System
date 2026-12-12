export function GlowBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-ink"
    >
      <div className="pointer-events-none absolute -top-32 -left-24 h-[34rem] w-[34rem] rounded-full bg-oxblood/45 blur-[130px]" />
      <div className="pointer-events-none absolute top-1/4 -right-28 h-[30rem] w-[30rem] rounded-full bg-petrol/40 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-36 left-1/3 h-[28rem] w-[28rem] rounded-full bg-ember/30 blur-[140px]" />
      <div className="grain pointer-events-none absolute inset-0" />
    </div>
  );
}
