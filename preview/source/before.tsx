// Typical generic output: what plankui-design is there to stop.
export function Before() {
  return (
    <section className="w-screen max-w-full rounded-2xl bg-linear-to-br from-violet-600 to-blue-500 p-[30px] text-center text-white shadow-2xl">
      <span className="text-xs uppercase tracking-widest opacity-70">🚀 Pricing</span>
      <h2 className="mt-3 text-4xl font-bold text-white">Unlock seamless uptime!</h2>
      <p className="mt-2 text-center opacity-60">Trusted by 10,000+ teams. Lorem ipsum status pages that empower your business.</p>
      <BeforeRegion />
      <div className="mt-6 rounded-2xl bg-white p-6 text-zinc-900 shadow-xl">
        <div className="rounded-xl bg-violet-50 p-4 text-center shadow-lg">
          <p className="text-[11px] uppercase tracking-wider text-violet-600">Most popular ⭐</p>
          <p className="text-5xl font-extrabold">$24</p>
        </div>
        <div className="mt-4 flex justify-center gap-3">
          <button className="rounded-full bg-violet-600 px-5 py-2 text-white transition-all hover:scale-105">Get started now!</button>
          <button className="rounded-full bg-blue-600 px-5 py-2 text-white transition-all hover:scale-105">Book a demo 🎉</button>
        </div>
      </div>
    </section>
  );
}

export function BeforeRegion() {
  return (
    <div className="relative mx-auto mt-6 w-56">
        <select aria-label="Region" className="w-full appearance-none rounded-lg border border-white/40 bg-white/10 py-2 pl-3 pr-2 text-left text-sm text-white">
          <option>Frankfurt</option>
        </select>
        <span className="pointer-events-none absolute right-1 top-2 text-xs">▼</span>
    </div>
  );
}
