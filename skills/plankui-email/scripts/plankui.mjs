#!/usr/bin/env node
// Ask the PlankUI MCP server (@plankui/mcp) for the real API, from any agent or a plain shell.
// Usage:
//   node plankui.mjs list [category]        every free component, block and chart
//   node plankui.mjs search "<intent>"      components that match an intent
//   node plankui.mjs get <slug> [--base]    source, deps, usage and props
//   node plankui.mjs usage <slug> [--base]  usage and props only
//   node plankui.mjs templates              free full-page templates
//   node plankui.mjs template <slug>        a template's page source
//   node plankui.mjs setup                  tokens.css, styles.css and the cn helper
//   node plankui.mjs theming                themes, styles and accents
//   node plankui.mjs free                   free component slugs, one per line
// Set PLANKUI_MCP=/path/to/server.mjs to use a local server instead of `npx -y @plankui/mcp@<MCP_VERSION>`.
// Pinned because the Claude plugin directory accepts pinned launchers only; raise it with each @plankui/mcp release (and in .mcp.json).
const MCP_VERSION = "0.1.11";
import { spawn } from "node:child_process";

const [cmd = "help", ...rest] = process.argv.slice(2);
const base = rest.includes("--base");
const arg = rest.filter((a) => a !== "--base").join(" ");

const calls = {
  list: () => ["list_components", arg ? { category: arg } : {}],
  free: () => ["list_components", {}],
  search: () => ["search_components", { query: arg }],
  get: () => ["get_component", { slug: arg, ...(base && { primitives: "base" }) }],
  usage: () => ["get_component_usage", { slug: arg, ...(base && { primitives: "base" }) }],
  templates: () => ["list_templates", {}],
  template: () => ["get_template", { slug: arg }],
  setup: () => ["get_setup", {}],
  theming: () => ["get_theming", {}],
};

if (!calls[cmd] || (["search", "get", "usage", "template"].includes(cmd) && !arg)) {
  console.log("Usage: node plankui.mjs list|free|search <q>|get <slug> [--base]|usage <slug> [--base]|templates|template <slug>|setup|theming");
  process.exit(cmd === "help" ? 0 : 1);
}

export function callTool(name, args) {
  const local = process.env.PLANKUI_MCP;
  const child = local
    ? spawn(process.execPath, [local], { stdio: ["pipe", "pipe", "inherit"] })
    : spawn("npx", ["-y", `@plankui/mcp@${MCP_VERSION}`], { stdio: ["pipe", "pipe", "inherit"], shell: process.platform === "win32" });
  const send = (msg) => child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...msg }) + "\n");
  return new Promise((resolve, reject) => {
    let buf = "";
    const timer = setTimeout(() => { child.kill(); reject(new Error("The PlankUI MCP server did not answer within 60 s.")); }, 60_000);
    child.on("error", reject);
    child.stdout.on("data", (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line) continue;
        const msg = JSON.parse(line);
        if (msg.id === 1) {
          send({ method: "notifications/initialized" });
          send({ id: 2, method: "tools/call", params: { name, arguments: args } });
        } else if (msg.id === 2) {
          clearTimeout(timer);
          child.kill();
          if (msg.error) return reject(new Error(msg.error.message));
          resolve((msg.result.content || []).map((c) => c.text).join("\n"));
        }
      }
    });
    send({ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "plankui-skills", version: "0.1.0" } } });
  });
}

const [tool, args] = calls[cmd]();
try {
  const text = await callTool(tool, args);
  if (cmd === "free") {
    // Lines look like "- button (Actions): …" or "- x (Blocks, Pro): …"; keep the free ones.
    for (const m of text.matchAll(/^- ([a-z0-9-]+) \(([^)]*)\)/gm)) if (!/Pro/.test(m[2])) console.log(m[1]);
  } else console.log(text);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
