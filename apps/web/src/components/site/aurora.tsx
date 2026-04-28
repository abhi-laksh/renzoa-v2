// Coffee-tinted aurora gradient mesh.
// Fixed to viewport so it doesn't repaint on scroll.
// Parented behind everything via -z-10 + pointer-events-none.

export function Aurora() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute -top-60 left-1/2 size-[1200px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(200,154,106,0.5),transparent_70%)]" />
      <div className="absolute top-[35%] -right-60 size-[900px] rounded-full bg-[radial-gradient(closest-side,rgba(90,56,37,0.28),transparent_70%)]" />
      <div className="absolute bottom-[10%] -left-40 size-[700px] rounded-full bg-[radial-gradient(closest-side,rgba(228,176,127,0.45),transparent_70%)]" />
      <div className="absolute top-[70%] left-1/3 size-[500px] rounded-full bg-[radial-gradient(closest-side,rgba(120,70,40,0.2),transparent_70%)]" />
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-multiply"
        style={{
          backgroundImage:
            "radial-gradient(rgba(42,26,16,0.55) 1px, transparent 1px)",
          backgroundSize: "5px 5px",
        }}
      />
    </div>
  );
}
