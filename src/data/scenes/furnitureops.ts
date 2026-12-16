import type { Scene } from "../types";

/**
 * FurnitureOps.
 *
 * The repository's own README declines to publish any benchmark figure
 * because none has been captured in a reproducible, checked-in form, so
 * this page publishes none either.
 *
 * READ AGAINST THE CODE, NOT THE README. The README describes a single
 * writer: every decrement through one row-locking database function.
 * The code at the pinned commit has two paths that write stock — that
 * function, behind the queue, and an inventory route that decrements
 * with its own compare-and-set. This page describes what the code does
 * and says where it and the README part company.
 */

const REPO = "https://github.com/ronitsaha11/FurnitureOps";
const SHA = "2efbe37e92d2f241b175a344628404deb9871006";
const BLOB = `${REPO}/blob/${SHA}`;
const TREE = `${REPO}/tree/${SHA}`;
const LIVE = "https://furniture-ops-navy.vercel.app";
const M = "2026-12-17";

export const furnitureops: Scene = {
  slug: "furnitureops",
  sceneNumber: 5,
  name: "FurnitureOps",
  subtitle: "Inventory that stays correct under concurrent purchases",
  category: "Backend · Concurrency",
  tier: "supporting",

  oneLiner:
    "An inventory backend built around one constraint: stock counts stay correct under concurrent purchases, retried requests and partial failures. The queue, the locking and the audit trail all exist in service of that guarantee.",

  status:
    "Deployed on Vercel. The storefront and the admin panel are live; the queue worker that applies purchases is still run by hand rather than as a deployed process.",

  problem:
    "`UPDATE inventory SET quantity = quantity - 1` under concurrent requests is a race: two buyers read the same count and both succeed, and the shop sells a chair it does not have. Retries make it worse, because a buyer who double-clicks or whose request is retried by the network can be charged twice for one intent. Checking in application code does not close the window — it only moves it.",

  invariant:
    "Stock never goes below zero, and a retried request is not a second purchase. On the queued path a database function locks the row before it decides; an idempotency key turns a duplicate into a no-op before it is queued.",

  approach:
    "A purchase is accepted at the edge, checked against a Redis-backed idempotency key and pushed onto a queue rather than written synchronously. A separate worker consumes it with retries, a circuit breaker and a dead-letter queue, and applies the change through a Postgres function, `decrement_stock_atomic`, that takes the row with SELECT … FOR UPDATE, refuses an oversell and writes the audit record in the same transaction. Alongside it, the inventory route can decrement directly with a compare-and-set — the update only lands if the stock is still the value it read. The audit table is append-only under row-level security, and edge middleware adds security headers, distributed rate limiting and a maximum session age for admin routes.",

  hardPart: {
    title: "Two ways to say no to the second buyer",
    body:
      "Checking stock in a handler and then writing is two statements, and another request fits between them. There are two honest ways to close that window, and this codebase uses both. The queued path takes a pessimistic lock: the database function holds the row FOR UPDATE, so the second buyer waits and then reads the true count. The direct route is optimistic: it writes only where the stock still equals the value it read, so a concurrent change makes the write match nothing and the request fails instead of overselling. Each is correct on its own. Having both means the guarantee lives in two places rather than one, which is the part still to finish.",
  },

  limitation:
    "Stock is written by two paths — the queued row-locking function and a direct route with its own compare-and-set — so the single-writer design the README describes is not yet what the code does. The queue worker is not deployed as a persistent process; the repository's roadmap says it is run by hand, so the live deployment is the storefront and admin rather than the full purchase pipeline. The production build is configured to ignore TypeScript and ESLint errors, so a type error does not stop a deploy. No concurrency or load figures are published, because none has been captured in a reproducible form.",

  ownership: "Sole author. All 22 commits.",

  stack: [
    "Next.js 14",
    "TypeScript",
    "Supabase Postgres",
    "PL/pgSQL",
    "Row Level Security",
    "Upstash Redis",
    "Playwright",
    "Vercel",
  ],

  layers: [
    {
      id: "edge",
      name: "Edge middleware",
      role: "Security headers on every response, distributed rate limiting, and a maximum session age for admin requests.",
      modules: ["src/middleware.ts", "src/lib/rate-limit.ts"],
      depth: 4,
    },
    {
      id: "api",
      name: "API and idempotency",
      role: "Route handlers that accept a purchase, check its idempotency key and enqueue it rather than writing stock.",
      modules: ["src/lib/idempotency.ts", "supabase/idempotency.sql"],
      depth: 3,
    },
    {
      id: "worker",
      name: "Queue worker",
      role: "Consumes the queue with retries, a circuit breaker and a dead-letter queue. Run by hand today.",
      modules: ["scripts/inventory-worker.ts", "scripts/reprocess-dlq.ts"],
      depth: 2,
    },
    {
      id: "rpc",
      name: "Stock function",
      role: "The queued path's writer: locks the row, refuses an oversell and audits in the same transaction.",
      modules: ["supabase/atomic_stock_rpc.sql", "supabase/consistency_hardening.sql"],
      depth: 1,
    },
    {
      id: "audit",
      name: "Audit and RLS",
      role: "An append-only audit log under row-level security: inserts only, no updates, no deletes.",
      modules: ["supabase/audit_lockdown.sql", "supabase/production_hardening.sql"],
      depth: 0,
    },
  ],

  signature: {
    formation: "pipeline",
    ramp: 3,
    nodes: 120,
    stages: [
      { id: "buy", label: "Buy", note: "A purchase request arrives — possibly twice, from a double-click or a retry." },
      { id: "idem", label: "Idempotency", note: "A Redis-backed key turns a repeated request into a no-op before it reaches the queue." },
      { id: "queue", label: "Queue", note: "The purchase is enqueued, not written. The request returns without touching stock." },
      { id: "worker", label: "Worker", note: "Retries, a circuit breaker, and a dead-letter queue for jobs that keep failing." },
      {
        id: "lock",
        label: "Row lock",
        note: "SELECT … FOR UPDATE. Of two concurrent buyers for the last item, one gets it and the other is refused.",
        boundary: true,
      },
      { id: "audit", label: "Audit", note: "Written in the same transaction. The table cannot be updated or deleted." },
    ],
  },

  readings: [
    {
      id: "fo-commits",
      value: "22",
      label: "Commits · sole author",
      detail: "One contributor, September to November 2026.",
      confidence: "measured",
      samples: [
        { label: "Contributors — one entry", href: `${REPO}/graphs/contributors`, kind: "api", measuredAt: M },
        { label: "Commit history", href: `${REPO}/commits/main`, kind: "commit", measuredAt: M },
      ],
    },
    {
      id: "fo-sql",
      value: "9",
      label: "SQL files carrying the guarantees",
      detail: "Schema, the row-locking stock function, idempotency, audit lockdown, the kill switch and the RLS hardening passes.",
      confidence: "measured",
      samples: [
        { label: "supabase/", href: `${TREE}/supabase`, kind: "code", measuredAt: M },
        { label: "atomic_stock_rpc.sql", href: `${BLOB}/supabase/atomic_stock_rpc.sql`, kind: "code", measuredAt: M },
      ],
    },
    {
      id: "fo-live",
      value: "live",
      label: "Storefront and admin · deployed",
      detail: "On Vercel. The queue worker is not part of the deployment.",
      confidence: "measured",
      samples: [{ label: "furniture-ops-navy.vercel.app", href: LIVE, kind: "deploy", measuredAt: M }],
    },
  ],

  decisions: [
    {
      id: "fo-adr-lock",
      title: "Lock the row in the database rather than check in the handler",
      context:
        "Two concurrent buyers for the last item must not both succeed. A check in application code followed by an update leaves a window between the two.",
      options: [
        { option: "Check stock in the handler, then update", rejected: true, reason: "Two statements, and another request fits between them." },
        { option: "Optimistic compare-and-set on the update", rejected: false, reason: "Used on the direct route: the write lands only if stock is unchanged, and a lost race fails cleanly." },
        { option: "A Postgres function that takes the row FOR UPDATE", rejected: false, reason: "Used behind the queue: the second buyer waits and then sees the true count, and the audit record is written in the same transaction." },
      ],
      decision:
        "Both closing strategies exist in the code: pessimistic locking on the queued path, compare-and-set on the direct route.",
      consequence:
        "Neither path can oversell. The cost is that the guarantee is implemented twice, and consolidating it into the one function is the remaining work.",
    },
  ],

  links: [
    { label: "REPOSITORY", href: REPO },
    { label: "LIVE", href: LIVE },
    { label: "SPECIFICATION", href: `${BLOB}/supabase/atomic_stock_rpc.sql` },
  ],

  year: "2026",
  confidence: "measured",
};
