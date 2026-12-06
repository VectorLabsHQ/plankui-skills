// Generic cards: what an agent writes with no rules (inline hex so they render as they would elsewhere).
const grad = (a: string, b: string) => ({ backgroundImage: `linear-gradient(135deg, ${a}, ${b})` });
export function BeforeCards() {
  return (
    <>
      <div className="rounded-2xl p-6 text-white shadow-2xl" style={grad("#6366f1", "#9333ea")}>
        <p className="text-xs uppercase tracking-widest opacity-70">📈 Revenue</p>
        <p className="mt-2 text-4xl font-black">$1.2M</p>
        <p className="mt-1 text-sm" style={{ color: "#86efac" }}>+312% 🚀 Crushing it!</p>
      </div>
      <div className="rounded-3xl p-6 text-center shadow-xl" style={{ background: "#ffffff", color: "#111827" }}>
        <div className="mx-auto size-16 rounded-full" style={grad("#ec4899", "#fb923c")} />
        <p className="mt-3 text-lg font-bold">John Doe</p>
        <p className="text-sm" style={{ color: "#9ca3af" }}>Rockstar Ninja Engineer ⚡</p>
        <div className="mt-4 rounded-xl p-3 shadow-inner" style={{ background: "#f9fafb" }}>
          <button className="w-full rounded-full py-2 text-white transition-all hover:scale-105" style={{ background: "#9333ea" }}>Follow!</button>
        </div>
      </div>
      <div className="rounded-2xl border p-6 text-center" style={{ background: "#faf5ff", borderColor: "#e9d5ff", color: "#581c87" }}>
        <p className="text-4xl">✨</p>
        <p className="mt-3 text-lg font-bold">Seamless Integration</p>
        <p className="mt-1 text-sm opacity-70">Unlock next-gen workflows that supercharge your team effortlessly.</p>
        <a href="#" className="mt-4 inline-block text-sm font-semibold" style={{ color: "#9333ea" }}>Learn more →</a>
      </div>
      <div className="rounded-2xl p-6 text-white shadow-2xl" style={{ background: "#111827" }}>
        <p className="text-[11px] uppercase tracking-wider" style={{ color: "#9ca3af" }}>Notifications</p>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm">Email alerts</p>
          <div className="h-6 w-11 rounded-full p-1" style={{ background: "#22c55e" }}><div className="ml-auto size-4 rounded-full" style={{ background: "#ffffff" }} /></div>
        </div>
        <button className="mt-6 w-full rounded-lg py-2 text-sm font-bold transition-all" style={grad("#06b6d4", "#3b82f6")}>SAVE CHANGES!!</button>
      </div>
    </>
  );
}
