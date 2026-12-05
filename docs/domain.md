# Domain specification

This document defines what Avocado models, who is allowed to do what, and the rules the software must enforce. It is
the specification: where the implementation and this document disagree, the implementation is wrong.

## 1. Scope

Avocado covers the outbound side of an FMCG distributor: taking stock from suppliers into a depot, moving it to outlets
on planned routes, selling it on credit terms, and collecting the money. It does not cover procurement planning,
manufacturing, or the distributor's own payroll and accounting ledger beyond the receivable.

The unit of work is one **trading day at one depot**. Every screen is a view over the same day: what was planned, what
happened, and what it is worth.

## 2. Actors

| Actor | Sees | May do |
| --- | --- | --- |
| Depot supervisor | Everything at their depot | Assign routes and vans, release or hold a load-out, close a route, clear exceptions |
| Field sales rep | Their own route and outlets | Record a visit, write an order within the outlet's terms, record a return, report a shelf or price issue |
| Credit clerk | All receivables and holds | Release a held order, record a payment, set or change a credit limit within their approval band |
| Commercial manager | All depots, all cycles | Set targets and price lists, approve discounts above the rep's band, review coverage and returns |
| Depot operator (warehouse) | Stock at the depot | Book receipts, record damage, run a stock count, load and unload a van |

How these actors map to enforced roles and permissions is specified in [rbac.md](rbac.md). Roles are additive per depot. A person may hold a role at more than one depot; nothing crosses depots except the
commercial manager's view and consolidated reporting.

## 3. The trading cycle

A distributor does not sell every outlet every day. Outlets are grouped into **route days**: a route runs on fixed
weekdays, and the set of route days repeats over a **cycle** (26 working days in the Cairo North depot, six days a week).

- Each route day has an ordered list of stops, one per outlet.
- A cycle is numbered, and every order, visit and target carries the cycle day it belongs to.
- A route day is planned before the day starts and closed at the end of it. Closing is what makes the day's numbers
  final.

## 4. Entities

### Depot
A physical warehouse. Owns stock, vans, routes, staff and a price list. Identified by a short code (`Cairo North`).

### Van
A vehicle assigned to a route for a day. A van carries a **load-out**: the quantity of each SKU it left with. Van stock
is separate from depot stock from the moment of load-out until the route closes.

### Route
A named, ordered set of outlets served together, with a rep, a van and a weekday pattern (`R-01`, Saturdays and
Tuesdays). A route belongs to one depot.

### Route day
One route, one date. Carries the planned stops, the assigned rep and van, the load-out, and a state:

| State | Meaning |
| --- | --- |
| `loading` | The van is being loaded; the route has not started |
| `on-route` | The rep has started and the route is in progress |
| `delayed` | In progress but behind the planned sequence by more than the tolerance (45 minutes) |
| `closed` | Reconciled: visits recorded, cash and stock accounted for |

### Outlet
A point of sale that buys from the distributor. Fields that matter commercially:

- **Channel**: hypermarket, supermarket, mini market, grocery, kiosk, pharmacy, bakery. Channel drives visit frequency,
  typical drop size and which promotions apply.
- **Credit terms**: cash on delivery, or a credit limit in EGP with a term in days (7, 14, 30). A limit of zero means
  cash only.
- **Route day**: which route and weekday serves it.
- **Status**: `provisional` until the first delivered order and a trade licence are on file; `active`; `suspended` when
  the credit clerk stops supply.

### SKU and price list
An SKU is a sellable unit with a code, a name, a category and a unit of measure. The depot's price list holds, per SKU,
the list price, the trade price per channel and any active promotion. Prices are per unit and exclusive of tax.

### Visit
A rep's arrival at an outlet on a route day. A visit has a planned time, an actual time, a duration and an outcome:

| Outcome | Meaning |
| --- | --- |
| `ordered` | The outlet placed an order |
| `no-order` | The outlet was seen and did not order |
| `closed` | The outlet was shut; the rep records the reason |
| `missed` | The stop was not visited by the end of the day |
| `refused` | The outlet declined the visit |

Coverage counts `ordered`, `no-order` and `closed` as visited; `missed` does not count.

### Order and order lines
An order is written by a rep at an outlet on a route day, or by the depot on the outlet's behalf.

- An order has a header (outlet, route day, rep, channel, payment terms, currency) and lines (SKU, quantity, unit price,
  discount, line total).
- States: `draft` → `confirmed` → `delivered` → `invoiced`. A `draft` is not a commitment and may be edited freely. A
  `confirmed` order is a commitment on both sides.
- `held` is not a state of its own: an order is held when a credit check fails at confirmation. The hold carries the
  reason and the amount that breached the limit, and the order cannot move to `delivered` until it is released.
- An order line's unit price must come from the depot price list for the outlet's channel, or carry an approved
  discount.

### Invoice and receivable
A delivered order produces an invoice. An invoice is due on the outlet's term. The outlet's **receivable** is the sum of
unpaid invoices minus unapplied payments and approved credit notes, aged by due date into current, 1–15, 16–30 and over
30 days past due.

### Payment
Cash or bank transfer recorded against an outlet, applied to specific invoices. Unapplied amounts stay on the account as
credit and offset the next invoice.

### Return and damage
A return is stock coming back from an outlet (short-dated, damaged, or wrongly supplied) with a reason and a credit
note. Damage at the depot or on the van is a separate movement that never becomes a credit note. Returns reduce net
sales; damage does not.

### Stock movement
Every change in quantity is a movement with a reason: `receipt`, `load-out`, `return-in`, `sale`, `damage`, `count`.
Stock on hand is the sum of movements, never a number edited in place. Depot and van stock are separate balances.

### Target
A per-depot, per-cycle figure for net sales, coverage and collections, split by route day where the distributor plans
that way. Targets are set by the commercial manager and are the denominator of every "of target" figure.

## 5. Rules

**R1 — Order lifecycle.** `draft` may be edited or deleted by its author. Confirming runs the credit check (R2) and
freezes prices. Delivering records the stock movement out of the van and creates the invoice. An order may not skip a
state.

**R2 — Credit check.** At confirmation, compute the outlet's exposure: open receivable plus the value of orders
confirmed but not yet invoiced, plus this order. If exposure exceeds the credit limit, or the account has any balance
more than 30 days past due, the order is held. A credit clerk may release a held order with a reason; the release is
recorded against the order and the clerk's name. A suspended outlet cannot be released at all.

**R3 — Visit and coverage.** Every planned stop ends the day in exactly one outcome. A route cannot be closed while a
stop has no outcome; the supervisor either records the outcome or marks it missed. Coverage for a route day is visited
stops divided by planned stops.

**R4 — Route close and reconciliation.** Closing a route requires: every stop resolved, every order either delivered or
cancelled, van stock reconciled (load-out minus sales minus returns equals what came back, within the counted
variance), and cash collected accounted for. A variance above the tolerance (2% of load-out value, or EGP 500,
whichever is larger) needs a supervisor's note.

**R5 — Pricing.** A line price is the channel trade price, adjusted by an active promotion. A rep may discount up to 3%
of list without approval; 3–7% needs the depot supervisor; above 7% needs the commercial manager. Discounts are
recorded on the line, with the approver, so margin can be reconstructed later.

**R6 — Returns.** A return needs a reason and reduces the outlet's receivable through a credit note. Short-dated stock
returns to the depot as `return-in` and is not resellable without a quality check; damaged stock is written off as
`damage` and never credited twice.

**R7 — Stock cover and allocation.** Cover days for an SKU is on-hand divided by its trailing 14-day daily run rate. An
SKU under five cover days is short. When supply cannot cover every route, the depot allocates by channel priority and
by the outlet's recent drop size; allocation is recorded so a rep can see why a line was cut.

**R8 — Aging and holds.** Aging is by due date, not invoice date. An outlet with any balance more than 30 days past due
is flagged; two consecutive cycle days flagged moves the outlet to `suspended` unless the credit clerk records a promise
to pay with a date.

## 6. Metric definitions

| Metric | Definition |
| --- | --- |
| Net sales | Invoiced value of delivered orders, minus returns and credit notes, for the period. Excludes tax. |
| Orders booked | Count of orders confirmed in the period, whether or not delivered. |
| Average drop size | Net sales divided by the count of outlets that ordered. |
| Coverage | Visited stops divided by planned stops, for a route day or a cycle. |
| Strike rate | Stops with an order divided by visited stops. |
| Outstanding | Sum of unpaid invoice balances at the moment of reading, aged by due date. |
| Over 30 days | The part of outstanding more than 30 days past due. |
| Cash collected | Payments applied to invoices in the period. |
| Stock cover | On-hand divided by trailing 14-day daily run rate, in days. |
| Cycle attainment | Cycle-to-date net sales divided by the cycle target, prorated by elapsed route days. |

## 7. Invariants

1. A stock balance is always the sum of its movements; there is no other way to change it.
2. An invoice exists only for a delivered order, and a delivered order has exactly one invoice.
3. A payment is either applied to invoices or unapplied; the two always sum to the payment amount.
4. A receivable never goes negative; an overpayment becomes unapplied credit.
5. A closed route day is immutable except by a supervisor's correcting entry, which carries a reason and is visible in
   the day's history.
6. Every number on a screen is traceable to the records behind it; no figure is typed in by hand.

## 8. Open questions

- **Van sales versus pre-sales.** Van sales invoices at the point of sale and reconciles stock at route close; pre-sales
  invoices at the depot and delivers later. The dashboard currently treats both as one route with a value, and the
  order book does not yet distinguish them.
- **Promotions.** Whether a promotion is a price reduction on the line or a rebate settled after the cycle. This changes
  whether net sales are reduced at order time.
- **Multi-currency.** All figures are EGP today. Imported SKUs may need a cost currency before margin reporting is
  possible.
- **Returns window.** The number of days after delivery in which an outlet may return short-dated stock is a commercial
  decision that has not been fixed.

## 9. Non-goals

- Route optimisation by geography or drive time; routes are planned by the distributor.
- Manufacturing, procurement and supplier settlement.
- Full financial accounting: Avocado owns the receivable, not the general ledger.
