// Renders one branch's Storage, Function, and Postgres logs as a single timeline.
//
//   node scripts/timeline.mjs --since 15m
//   node scripts/timeline.mjs --start-time 2026-12-19T15:15:00Z --branch fix-avatar-timeout
//
// Writes timeline.html. Pass --all to keep the noise lines this view hides by default.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const keepAll = args.includes("--all");
const passthrough = args.filter((a) => a !== "--all");
if (!passthrough.some((a) => a === "--since" || a === "--start-time")) passthrough.push("--since", "15m");

const out = execFileSync(
  "npx",
  ["neon", "logs", "query", ...passthrough, "--sort-order", "asc", "--limit", "1000", "--output", "json"],
  { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
);
const { logs } = JSON.parse(out.slice(out.indexOf("{")));

const NOISE = [
  /LOG stats:/,
  /^invoke (begin|end)$/,
  /runtime_unhealthy|evict_grace/,
  /user=\[cloud_admin\]|connection received: host=127\.0\.0\.1/,
  /"operation":"create_bucket"/,
];

function describe(r) {
  if (r.source === "storage") {
    const s = JSON.parse(r.message);
    const kb = (s.bytes / 1024).toFixed(1);
    return { text: `${s.operation} ${s.object_key}`, detail: `${s.http_status} · ${kb} KB · ${Math.round(s.duration_ms)} ms`, error: s.http_status >= 500 };
  }
  if (r.source === "pg_endpoint") {
    const m = /sqlstate=\[(\w+)\].*app=\[([^\]]*)\].*?\]\s+(\w+):\s+(.*)$/.exec(r.message);
    if (m) return { text: `${m[3]}: ${m[4]}`, detail: `sqlstate ${m[1]} · app ${m[2]}`, error: m[3] === "ERROR" || m[3] === "FATAL" };
    return { text: r.message.replace(/^\S+ \S+ \S+ /, ""), detail: r.attributes?.["log.source"] ?? "", error: false };
  }
  return { text: r.message, detail: r.service_name.replace("neon-function/", "function "), error: r.severity_text === "ERROR" };
}

const lanes = { storage: "Object Storage", function: "Functions", pg_endpoint: "Lakebase Postgres" };
const rows = logs
  .filter((r) => keepAll || !NOISE.some((re) => re.test(r.message)))
  .map((r) => ({ ...r, ...describe(r) }));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const time = (ts) => new Date(ts).toISOString().slice(11, 23);

const html = `<!doctype html><html><head><meta charset="utf-8"><title>Backend timeline</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  body { margin: 0; background: #0b0d0e; color: #e8edef; font-family: Inter, system-ui, sans-serif; }
  .wrap { max-width: 1120px; margin: 0 auto; padding: 44px 32px; }
  h1 { font-size: 26px; margin: 0 0 6px; letter-spacing: -0.02em; }
  .sub { color: #8a959b; margin: 0 0 26px; font: 400 13px 'JetBrains Mono', monospace; }
  .legend { display: flex; gap: 10px; margin-bottom: 18px; }
  .row { display: grid; grid-template-columns: 110px 170px 1fr; gap: 16px; align-items: start; padding: 11px 14px; border-radius: 10px; border: 1px solid transparent; }
  .row + .row { margin-top: 4px; }
  .row.error { background: rgba(255, 99, 99, 0.07); border-color: rgba(255, 99, 99, 0.28); }
  .t { color: #8a959b; font: 400 12.5px 'JetBrains Mono', monospace; padding-top: 2px; }
  .badge { justify-self: start; font: 600 11.5px Inter, sans-serif; padding: 4px 9px; border-radius: 999px; border: 1px solid; }
  .storage { color: #7cc4ff; border-color: rgba(124, 196, 255, .35); background: rgba(124, 196, 255, .07); }
  .function { color: #f5b84b; border-color: rgba(245, 184, 75, .35); background: rgba(245, 184, 75, .07); }
  .pg_endpoint { color: #34d59a; border-color: rgba(52, 213, 154, .35); background: rgba(52, 213, 154, .07); }
  .msg { font: 500 13.5px 'JetBrains Mono', monospace; word-break: break-all; }
  .row.error .msg { color: #ff8a8a; }
  .detail { color: #8a959b; font: 400 12px 'JetBrains Mono', monospace; margin-top: 3px; }
</style></head><body><div class="wrap">
<h1>One branch, one log stream</h1>
<p class="sub">neon logs query ${esc(passthrough.join(" "))} · ${rows.length} records</p>
<div class="legend">${Object.entries(lanes).map(([k, v]) => `<span class="badge ${k}">${v}</span>`).join("")}</div>
${rows.map((r) => `<div class="row${r.error ? " error" : ""}"><span class="t">${time(r.timestamp)}</span><span class="badge ${r.source}">${lanes[r.source] ?? r.source}</span><div><div class="msg">${esc(r.text)}</div><div class="detail">${esc(r.detail)}</div></div></div>`).join("\n")}
</div></body></html>`;

writeFileSync("timeline.html", html);
console.log(`timeline.html: ${rows.length} records (${logs.length - rows.length} noise lines hidden)`);
