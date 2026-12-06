#!/usr/bin/env node
// Copy the shared scripts and basics into every skill, so each skill folder works on its own
// (Codex, Cursor and others install skills one folder at a time). Run after editing shared/.
import { readdirSync, copyFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shared = join(root, "shared");
for (const skill of readdirSync(join(root, "skills"))) {
  const dir = join(root, "skills", skill);
  mkdirSync(join(dir, "scripts"), { recursive: true });
  mkdirSync(join(dir, "references"), { recursive: true });
  for (const f of readdirSync(shared)) {
    copyFileSync(join(shared, f), join(dir, f.endsWith(".md") ? "references" : "scripts", f));
  }
  console.log(`synced ${skill}`);
}
