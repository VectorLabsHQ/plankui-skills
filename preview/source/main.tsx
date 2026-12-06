import { createRoot } from "react-dom/client";
import { Before, BeforeRegion } from "./before";
import { After, AfterRegion } from "./after";
import "../styles.css";

// Preview frame only: ?theme=ember&dark=1 shows how each side follows a theme change.
const q = new URLSearchParams(location.search);
const theme = q.get("theme") ?? "volt";
document.documentElement.classList.toggle("dark", q.get("dark") === "1");
document.documentElement.dataset.theme = theme;
if (q.get("zoom")) document.body.style.zoom = q.get("zoom")!;

const dropdowns = (
  <main className="grid min-h-dvh grid-cols-2 gap-8 bg-paper-2 p-8 text-ink">
    <div className="rounded-panel bg-linear-to-br from-violet-600 to-blue-500 p-10" style={{ zoom: 2 }}>
      <p className="mb-3 text-xs text-white">Raw select, arrow at right-1</p>
      <BeforeRegion />
    </div>
    <div className="rounded-panel border border-rule bg-paper p-10" style={{ zoom: 2 }}>
      <p className="mb-3 text-xs text-muted">PlankUI Select, chevron inset</p>
      <AfterRegion />
    </div>
  </main>
);

createRoot(document.getElementById("root")!).render(
  q.get("view") === "dropdowns" ? dropdowns :
  <main className="grid min-h-dvh grid-cols-2 gap-8 bg-paper-2 p-8 text-ink">
    <div>
      <p className="mb-3 text-sm text-muted">Before: generic output · 23 FAIL, 16 WARN</p>
      <Before />
    </div>
    <div>
      <p className="mb-3 text-sm text-muted">After plankui-design · 0 FAIL · theme {theme}{q.get("dark") === "1" ? ", dark" : ""}</p>
      <After />
    </div>
  </main>,
);
