# Access control (RBAC)

Specification for users, roles and permissions in Avocado. It is the source of truth for the feature: where the
implementation and this document disagree, the implementation is wrong. Business roles and their duties are defined in
[domain.md](domain.md) section 2; this document defines how they are enforced.

## 1. Scope

In scope:

- A registry of permissions, expressed as `resource:action` strings.
- Roles as named bundles of permissions, and users who hold one or more roles.
- Enforcement in the web app at two levels: route guards and component-level checks.
- Enforcement in the mock API, so the request contract already carries the authorisation outcome.
- Management screens for users and roles.
- A development identity switcher, because no backend exists to sign in against.
- A stub for data scope, defined as a separate axis from permissions.

Out of scope for this iteration:

- Authentication: sign-in, sessions, passwords, tokens, SSO.
- Enforcing data scope. The hook and the types exist; every scope resolves to `all`.
- Audit logging of access changes.
- Any persistence beyond the tab, consistent with the rest of the mock API.
- Third-party libraries. Access control is built on React context and the existing UI SDK components only.

## 2. Model

### 2.1 Permission

A permission is a string `resource:action`, both parts lowercase, `[a-z-]` only. Permissions answer one question: may
this user perform this operation. They never encode which records the user may touch.

All permissions are declared once, in a typed registry (`apps/web/src/access/registry.ts`). The registry is the only
place a permission string is written; every other module imports the `Permission` type derived from it. An unknown
string is a compile error in the web app and a `400` in the API.

Each registry entry carries: the permission string, a label key and a description key for both locales, and a group
used to lay out the permission matrix.

### 2.2 Role

A role is a named, ordered set of permissions.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable slug, for example `supervisor`. Never reused. |
| `name` | string | Display name, unique, case-insensitive. |
| `description` | string | One sentence. |
| `permissions` | `Permission[]` | No duplicates; every entry exists in the registry. |
| `system` | boolean | System roles cannot be edited or deleted. |

There is no role hierarchy and no inheritance. A role grants exactly the permissions it lists. A needed exception is a
new role, not a parent role.

### 2.3 User

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Stable. |
| `name` | string | Display name. |
| `email` | string | Unique, case-insensitive. |
| `status` | `active` or `disabled` | A disabled user holds no effective permissions. |
| `roleIds` | string[] | At least one. A user may hold several. |

### 2.4 Effective permissions

The effective permission set of a user is the union of the permissions of every role the user holds. A disabled user
has the empty set. Resolution is a pure function, `resolvePermissions(user, roles)`, with no I/O and no caching beyond
memoisation on its inputs. Roles are additive per depot in the domain model; the depot dimension belongs to scope
(section 6), not to this union.

## 3. Registry

Permissions that exist in this iteration. Each maps to something the application already does or a screen it already
has.

| Group | Permission | Gates |
| --- | --- | --- |
| Views | `dashboard:view` | Dashboard route |
| | `orders:view` | Orders route |
| | `outlets:view` | Outlets route |
| | `routes:view` | Routes route |
| | `inventory:view` | Inventory route |
| | `collections:view` | Collections route |
| Orders | `orders:create` | New order |
| Visits | `visits:record` | Log a visit |
| Outlets | `outlets:create` | Add outlet |
| | `outlets:import` | Import outlets |
| Routes | `routes:plan` | Plan a route |
| | `routes:print` | Print day sheet |
| Inventory | `stock:receive` | Book a receipt |
| | `stock:count` | Stock count |
| Collections | `payments:record` | Record a payment |
| | `statements:issue` | Issue a statement |
| Administration | `users:view` | Users screen, read |
| | `users:manage` | Create, edit, disable users and assign roles |
| | `roles:view` | Roles screen, read |
| | `roles:manage` | Create, edit and delete custom roles |

A `view` permission is required to reach a route. It does not imply any write permission, and a write permission does
not imply the matching `view`; the starter roles always grant both together where both make sense.

Reserved, not registered until the feature exists: `orders:release`, `credit:set-limit`, `returns:record`,
`routes:close`, `targets:manage`, `prices:manage`. These follow the rules in domain.md and are listed here so the naming
stays consistent.

## 4. Starter roles

Four system roles ship. Their names are the product's, and they map onto the actors in domain.md as follows.

| System role | Domain actor(s) | Intent |
| --- | --- | --- |
| Admin | none (system administration) | Everything, including access management |
| Supervisor | Depot supervisor; Depot operator duties for stock | Runs the depot day: outlets, routes, stock |
| Rep | Field sales rep | Works a route: orders and visits |
| Finance | Credit and collections clerk | Receivables and cash |

The commercial manager has no starter role. It is expressed as a custom role once price lists and targets exist.

### 4.1 The eight controls

| Control | Permission | Admin | Supervisor | Rep | Finance |
| --- | --- | :-: | :-: | :-: | :-: |
| Add outlet | `outlets:create` | yes | yes | no | no |
| Import outlets | `outlets:import` | yes | yes | no | no |
| Record a payment | `payments:record` | yes | no | no | yes |
| Book a receipt | `stock:receive` | yes | yes | no | no |
| Stock count | `stock:count` | yes | yes | no | no |
| Plan a route | `routes:plan` | yes | yes | no | no |
| Print day sheet | `routes:print` | yes | yes | no | no |
| Issue a statement | `statements:issue` | yes | yes | no | yes |

### 4.2 Remaining permissions

| Permission | Admin | Supervisor | Rep | Finance |
| --- | :-: | :-: | :-: | :-: |
| `dashboard:view` | yes | yes | yes | yes |
| `orders:view` | yes | yes | yes | yes |
| `outlets:view` | yes | yes | yes | yes |
| `routes:view` | yes | yes | yes | no |
| `inventory:view` | yes | yes | yes | no |
| `collections:view` | yes | yes | no | yes |
| `orders:create` | yes | yes | yes | no |
| `visits:record` | yes | yes | yes | no |
| `users:view`, `roles:view` | yes | no | no | no |
| `users:manage`, `roles:manage` | yes | no | no | no |

### 4.3 Seed users

| User | Roles | Purpose |
| --- | --- | --- |
| Hana Fahmy | Admin | Default identity; matches the header avatar |
| Karim Nabil | Supervisor | Depot supervisor walkthrough |
| Mostafa Kamel | Rep | Field rep walkthrough |
| Salma Reda | Finance | Credit clerk walkthrough |
| Youssef Adel | Rep, Finance | Exercises the union of two roles |
| Dina Hosny | Supervisor, disabled | Exercises the disabled state |

## 5. Enforcement

Client checks are a usability layer. The API check (5.4) is the authority.

### 5.1 Access context

`AccessProvider` wraps the application inside `DayProvider`. It holds the acting user, the role list and the resolved
permission set, and exposes:

```ts
interface Access {
  user: User;
  permissions: ReadonlySet<Permission>;
  can: (permission: Permission) => boolean;
  canAll: (...p: Permission[]) => boolean;
  canAny: (...p: Permission[]) => boolean;
}
```

`useAccess()` returns it. `usePermission(p)` returns a boolean. The provider recomputes when the acting user or any role
changes, so editing a role updates every mounted check without a reload.

### 5.2 Route guards

`<RequirePermission permission="outlets:view">` wraps a route element. When the check fails it renders the Forbidden
screen in place, inside the shell, with the URL unchanged. It does not redirect, so the address stays shareable and the
failure is visible. Guard table:

| Route | Permission |
| --- | --- |
| `/` | `dashboard:view` |
| `/orders` | `orders:view` |
| `/outlets` | `outlets:view` |
| `/routes` | `routes:view` |
| `/inventory` | `inventory:view` |
| `/collections` | `collections:view` |
| `/access/users` | `users:view` |
| `/access/roles` | `roles:view` |

The rail lists only destinations the user can open. A user with no `view` permission for the index route lands on the
first destination they can open; a user with none sees the Forbidden screen.

### 5.3 Component checks

`<Can permission="payments:record">` renders its children only when the check passes, with an optional `fallback`.
`usePermission` serves cases where the result changes props instead of presence.

A control the user lacks permission for is not rendered. This is distinct from a control that is unavailable for a
state reason: on a past day the write controls render disabled, as they do today. The two conditions compose, so a
control is enabled when the user holds the permission and the selected day is today.

Every one of the eight controls, New order and Log a visit is wrapped. Row-level actions inside dialogs are not
separately gated; the dialog is the unit.

### 5.4 Mock API

Every request carries `X-Avocado-User`, set by the API client from the acting user. Mock handlers resolve the user's
effective permissions against the current role store and check the permission required by the endpoint.

| Endpoint | Permission |
| --- | --- |
| `GET /api/days` | any known, active user (shell data) |
| `GET /api/day`, `GET /api/exceptions` | `dashboard:view` |
| `GET /api/orders` | `orders:view` |
| `POST /api/orders` | `orders:create` |
| `POST /api/visits` | `visits:record` |
| `GET /api/outlets` | `outlets:view` |
| `POST /api/outlets` | `outlets:create` |
| `POST /api/outlets/import` | `outlets:import` |
| `GET /api/routes` | `routes:view` |
| `POST /api/routes/plan` | `routes:plan` |
| `GET /api/stock` | `inventory:view` |
| `POST /api/receipts` | `stock:receive` |
| `POST /api/stock/count` | `stock:count` |
| `GET /api/receivables` | `collections:view` |
| `POST /api/payments` | `payments:record` |
| Statement and day sheet exports | none: both are built in the browser from data already read, so `statements:issue` and `routes:print` are enforced by the component check only |

Responses:

- Missing or unknown user header: `401`.
- Disabled user: `403`, error `user-disabled`. `GET /api/me` is the one exception: it still identifies the user, with an empty permission list, so the shell can say whose account is disabled.
- Permission not held: `403` with `{ "error": "forbidden", "permission": "<string>" }`.

Shell data used on every screen (the rail's counts and the route strip) is read with whatever the user's own view
permissions allow; a count the user cannot read is omitted, not zeroed. Each data hook is disabled without its `view`
permission, so no request is made that the API would refuse. The dashboard follows the same rule per panel: the field
board needs `routes:view`, the order book `orders:view`, stock cover `inventory:view` and the collections panel
`collections:view`; the exception queue and the day's figures need `dashboard:view`.

## 6. Data scope (stub)

Permissions say whether an operation is allowed. Scope says over which records. They are separate axes and are
evaluated independently: a request must pass both.

This iteration defines the types and the hook only:

```ts
type Scope =
  | { kind: "all" }
  | { kind: "depots"; depotIds: string[] }
  | { kind: "routes"; routeIds: string[] };

function useScope(resource: Resource): Scope;
```

`useScope` returns `{ kind: "all" }` for every user and resource. No screen filters by it yet. The intended later
binding is a scope per role assignment: a supervisor is bound to depots, a rep to routes. The user model gains a
`scopes` field at that point; nothing in section 2 changes. Screens that will need it call `useScope` when they are next
touched, so no query shape changes when scope turns on.

## 7. Management screens

Both are composed from existing UI SDK components. A component the screens need that the SDK does not have, for example
a checkbox or a switch, is added to the SDK and consumed from it; the app does not carry one-off copies.

### 7.1 Users (`/access/users`)

A table of users: name, email, roles, status. Reading needs `users:view`. With `users:manage`:

- Add a user: name, email, one or more roles. Email must be unique.
- Edit a user's name and roles.
- Disable or enable a user.

### 7.2 Roles (`/access/roles`)

Two panes: the role list, and the permission matrix for the selected role, grouped as in section 3. Reading needs
`roles:view`. With `roles:manage`:

- Create a role from scratch or from a copy of an existing one.
- Edit a custom role's name, description and permissions.
- Delete a custom role.

System roles render read-only with a visible marker. Each role shows its member count.

### 7.3 Invariants

1. A user always holds at least one role.
2. A role cannot be deleted while any user holds it (`409`, naming the count).
3. System roles cannot be edited or deleted (`403`).
4. At least one active user always holds a role that grants `users:manage` and `roles:manage`. The action that would
   remove the last one is refused (`409`), whether it disables the user, removes the role from them, or edits the role.
5. A user cannot disable themselves or remove their own last administrative role.
6. Role names and user emails are unique, case-insensitively (`409`).
7. Every permission on a role exists in the registry (`400` otherwise).

### 7.4 API

| Endpoint | Permission |
| --- | --- |
| `GET /api/me` | any known user |
| `GET /api/permissions` | `roles:view` |
| `GET /api/roles`, `GET /api/users` | `roles:view`, `users:view` |
| `POST /api/roles`, `PATCH /api/roles/:id`, `DELETE /api/roles/:id` | `roles:manage` |
| `POST /api/users`, `PATCH /api/users/:id` | `users:manage` |

`GET /api/me` returns the user, their roles and the resolved permission list; the web app uses it to seed
`AccessProvider`.

### 7.5 Agent-addressable controls

Both screens are operated by people and by agents, so every control says what it acts on:

- A row action carries a label naming its record, such as "Edit Karim Nabil" and "Disable Karim Nabil", because a table
  of identically labelled buttons cannot be told apart by name.
- A destructive control carries `data-agent-confirm` with the effect in words, such as "Deletes the Auditor role" and
  "Disables Karim Nabil, who then holds no permissions". The control that opens the confirmation dialog stays plain; the
  button inside the dialog carries the marker.
- The role list is a set of buttons, the selected one marked with `aria-current`, so the list is reachable by role and by
  keyboard.

### 7.6 Page geometry

Both screens take their frame from the shared components, so they sit on the same grid as the other screens:

- `PageHeader` for the title, the one line of context and the primary action.
- `Panel` for every box. The panel head insets its title and its actions by 16px. A panel whose body is a table is left
  full-bleed, because the table supplies its own 16px row inset. A panel whose body is fields or a matrix takes
  `padded`, which insets the body by 12px at the top and 16px on the other three sides.
- The role list is a row list: the items are full-bleed, and each item insets its own contents by 16px, so its text
  starts on the same line as the panel title above it.
- A notice at page level lines its text up with the page title column and its dismiss control with the page action
  column. `Notice` defaults to this; a notice inside a panel takes `align="panel"` to keep the panel's 16px inset.

Measured at 1440: page inset 24px, page title column at 268px, panel border at 268px, panel title and body content at
284px, table cells at 284px.

## 8. Development identity switcher

Without a backend there is nothing to sign in against, so the acting identity is chosen in the interface. The switcher
exists only while the mock API is in use and is removed with it.

- It lives in the header user menu and lists every seed and created user, with their roles and a disabled marker.
- A second mode, "Preview a role", acts as a synthetic user holding exactly one chosen role. It covers custom roles that
  no user holds yet.
- While acting as anyone other than the default user, the header shows the identity and the mode persistently.
- The choice is held in `sessionStorage`, so a reload keeps the identity while the data still resets, as for all mock
  state.
- The switcher changes the `X-Avocado-User` header and the `AccessProvider` input and nothing else. It does not bypass
  any check.
- Switching to a disabled user is allowed and shows the disabled behaviour: every request is `403 user-disabled` and the
  shell shows the Forbidden screen.

## 9. Interface text

Every label, description, error and notice is added to both locale files, `en` and `ar`. Permission and role labels are
resolved from registry keys, not stored on the role. Custom role names and descriptions are user data and are not
translated.

## 10. Layout

```
apps/web/src/access/
  registry.ts           permissions, groups, Permission type
  roles.ts              starter roles
  resolve.ts            resolvePermissions
  AccessContext.tsx     AccessProvider, useAccess, usePermission
  Can.tsx               component-level check
  RequirePermission.tsx route guard
  scope.ts              Scope type, useScope stub
  Forbidden.tsx         the Forbidden screen
  Home.tsx              the index route: dashboard, else the first destination the user can open
  destinations.ts       the ordered list of destinations and the permission each needs
apps/web/src/api/
  access.ts             queries and mutations for /api/me, users and roles
  acting.ts             the acting identity, held in sessionStorage
apps/web/src/routes/access/
  Users.tsx
  Roles.tsx
apps/web/src/app/IdentitySwitcher.tsx
apps/web/src/ui/Checkbox/        wraps the UI SDK checkbox, like the other primitives in ui/
apps/web/src/mocks/access.ts     seed users, role store, request authorisation
```

## 11. Acceptance

Verified in the browser at 1440 and 390, in both locales, and in `tsc` and the production build:

1. Admin: every route reachable, all eight controls present, both management screens present.
2. Supervisor: seven of the eight controls present (all except Record a payment);
   Collections reachable; the access screens absent from the rail and Forbidden by URL.
3. Rep: Orders, Outlets, Routes, Inventory and Dashboard reachable; Collections Forbidden by URL; New order and Log a
   visit present; none of the eight controls present.
4. Finance: Record a payment and Issue a statement present; Routes and Inventory Forbidden; no stock or outlet controls.
5. Rep and finance together: the union of both, including Collections and Record a payment.
6. Disabled user: every request `403 user-disabled`; Forbidden everywhere.
7. Past day: a permitted write control is disabled, an unpermitted one stays absent.
8. A request made directly to each write endpoint with an unpermitted user returns `403` naming the permission, and the
   state does not change.
9. Editing a custom role's permissions updates the rail and controls of a user holding it without a reload.
10. Each invariant in 7.3 refuses with the stated status and a message naming the cause.
11. No new entry in `package.json` dependencies for either workspace.
