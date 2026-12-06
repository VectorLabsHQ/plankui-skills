import { createRoot } from "react-dom/client";
import { BeforeCards } from "./before";
import { AfterCards } from "./after";
import "../styles.css";

const q = new URLSearchParams(location.search);
const theme = q.get("theme") ?? "volt";
document.documentElement.classList.toggle("dark", q.get("dark") === "1");
document.documentElement.dataset.theme = theme;
if (q.get("style")) document.documentElement.dataset.style = q.get("style")!;

createRoot(document.getElementById("root")!).render(
  <main className="min-h-dvh bg-paper-2 p-8 text-ink">
    <p className="mb-3 text-sm text-muted">Before: generic cards · 26 FAIL, 16 WARN</p>
    <div className="grid grid-cols-4 items-start gap-6">
      <BeforeCards />
    </div>
    <p className="mb-3 mt-10 text-sm text-muted">After plankui-design · 0 FAIL · theme {theme}{q.get("style") ? `, ${q.get("style")}` : ""}{q.get("dark") === "1" ? ", dark" : ""}</p>
    <div className="grid grid-cols-4 items-start gap-6">
      <AfterCards />
    </div>
  </main>,
);
