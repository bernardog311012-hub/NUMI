// Read opt-in NUMI profiling logs from stdin. Ignore unrelated log lines.
let input = "";
for await (const chunk of process.stdin) input += chunk;

const rows = [];
const pattern = /\[numi-perf\] trace=([\w-]+) scope=(\S+) (\S+) (\S+) status=(\d+|error) start_ms=(\d+) headers_ms=(\d+) total_ms=(\d+)/g;
for (const match of input.matchAll(pattern)) {
  const [, trace, scope, method, table, status, start, headers, total] = match;
  rows.push({ trace, scope, method, table, status: Number(status),
    start: Number(start), headers: Number(headers), total: Number(total) });
}

const groups = new Map();
const traces = new Map();
for (const row of rows) {
  const key = `${row.scope} ${row.method} ${row.table}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(row);
  if (!traces.has(row.trace)) traces.set(row.trace, []);
  traces.get(row.trace).push(row);
}
function percentile(values, fraction) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)];
}
function coveredMs(items) {
  const spans = items.map(r => [r.start, r.start + r.total]).sort((a, b) => a[0] - b[0]);
  let total = 0;
  let end = -Infinity;
  for (const [start, stop] of spans) {
    total += Math.max(0, stop - Math.max(start, end));
    end = Math.max(end, stop);
  }
  return total;
}
const queries = [...groups].map(([query, items]) => ({
  query, count: items.length,
  errors: items.filter(r => !Number.isFinite(r.status) || r.status >= 400).length,
  median_total_ms: percentile(items.map(r => r.total), 0.5),
  p95_total_ms: percentile(items.map(r => r.total), 0.95),
  max_total_ms: Math.max(...items.map(r => r.total)),
}));
const renders = [...traces].map(([trace, items]) => ({
  trace, requests: items.length, supabase_active_ms: coveredMs(items),
}));
console.log(JSON.stringify({ samples: rows.length, queries, renders }, null, 2));
