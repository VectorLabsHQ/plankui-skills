#!/usr/bin/env node
// Next.js App Router: add "use client" to PlankUI files that use React hooks or context.
// The PlankUI registry adds the directive itself (scripts/build-registry.mjs in plankui), but older
// copies lack it, and a server page that renders one fails with "useState is not a function".
// Run after every `npx plankui@latest add`. Safe to re-run.
//
//   node next-client.mjs [components/ui folder]   (default: src/components/ui, else components/ui)
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] || ["src/components/ui", "components/ui"].find(existsSync);
if (!dir || !existsSync(dir)) {
  console.error("No components/ui folder found. Pass its path.");
  process.exit(1);
}
const CLIENT = /\bReact\.use[A-Z]\w*\(|\buse[A-Z]\w*\s*[(<]|\bcreateContext\b|\bwindow\.|\bdocument\.|\bon[A-Z]\w*=\{\s*(?:\(|[a-z]\w*\s*=>|function\b)/;
let added = 0;
for (const f of readdirSync(dir).filter((f) => /\.tsx?$/.test(f))) {
  const path = join(dir, f);
  const src = readFileSync(path, "utf8");
  if (/^\s*["']use client["']/.test(src) || !CLIENT.test(src)) continue;
  writeFileSync(path, `"use client";\n\n${src}`);
  added++;
  console.log(`use client: ${f}`);
}
console.log(`${added} file(s) marked.`);
