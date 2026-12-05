# Avocado

Distribution control for an FMCG distributor. Avocado is the working surface a distributor's depot, field sales and
credit teams share: the day's routes and visits, the orders written against them, depot and van stock, and the money
still owed by each outlet.

The product is built around one question a depot supervisor asks all day: **is today on plan, and what needs a decision
before it closes?** Every screen answers a part of it with the same vocabulary — routes, visits, orders, cover, aging —
and the same numbers, read from the same records.

## Who uses it

| Role | What they do in Avocado |
| --- | --- |
| Depot supervisor | Watches the day as it happens: routes out, visits landed or missed, SKUs running out, exceptions to clear |
| Field sales rep | Works a route: visits outlets, records the visit, writes the order, checks what is on the van |
| Credit and collections clerk | Watches receivables by outlet, chases what is overdue, holds orders that breach a limit |
| Commercial manager | Reads the cycle against target: coverage, drop size, returns, stock cover |

## What is in this repository

Avocado is one workspace with two applications:

```
apps/
  web/          the operator interface (React, TypeScript, routed, served by the workspace dev server)
  api/          the workspace API — reserved, not built yet
docs/
  domain.md     the business model: actors, entities, rules and how the metrics are defined
  rbac.md       users, roles and permissions: the model, the starter roles and how access is enforced
```

The web app runs on its own today: in development it serves a local mock of the API it will talk to, so screens,
states and numbers are real to work with before the backend exists. When `apps/api` lands, the web app points at it and
the mock goes away; the request shapes are already the contract.

## Running it locally

Requirements: Node 20 or newer, npm 10 or newer.

```bash
npm install
npm run dev          # http://localhost:5173
```

Other commands, run from the repository root:

```bash
npm run build        # type-check and build the web app into apps/web/dist
npm run typecheck    # type-check only
npm run preview      # serve the production build
```

The dev server serves the mock API from the same process; no database, no environment variables and no external
service is needed to open the dashboard.

## What this first pass covers

- The workspace scaffold, so the API can be added as a second application without moving anything.
- The application shell: depot and section navigation, the day selector, and the routes board that runs down the side
  of every screen.
- The shared primitives the rest of the product will be built from: panels, tables, status marks, the hour strip, the
  metric ledger, empty and loading states.
- The dashboard, with the day's trading figures, the field board, the exception queue, stock cover, the aging of the
  receivable and the order book.
- Orders, Outlets, Routes, Inventory and Collections as real routes with honest empty states: each names the records it
  will manage and where those records already exist.

## Next

1. The workspace API and the outlet master it needs first.
2. The order book: filters, order detail, and the credit check that releases or holds an order.
3. Route planning and the van reconciliation that closes a route.
4. The collections ledger, with cash application against invoices.

Business rules for all four are written down in [docs/domain.md](docs/domain.md); where the code and the document
disagree, the document is the specification and the code is the defect. Access control is specified in
[docs/rbac.md](docs/rbac.md).
