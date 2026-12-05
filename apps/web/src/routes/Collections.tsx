import { EmptyState } from "../ui/EmptyState";
import { Panel } from "../ui/Panel";
import { useDay } from "../api/queries";
import { money } from "../domain/format";

export function Collections() {
  const day = useDay();

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Receivables</h1>
          <p className="page-head__meta">
            Aging by outlet, credit holds, promises to pay and the cash applied against each invoice.
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn">
            Record a payment
          </button>
          <button type="button" className="btn btn--primary">
            Issue a statement
          </button>
        </div>
      </div>

      <Panel
        title="Open ledger"
        note={day.data ? `${money(day.data.outstanding)} open · ${money(day.data.overdue30)} over 30 days` : undefined}
      >
        <EmptyState
          title="The collections ledger is not built yet"
          items={[
            "Every outlet with a balance, aged into current, 1–15, 16–30 and over 30 days.",
            "A hold that stops an order at the point it is written, with the reason attached to it.",
            "Cash application: which invoice a payment settles, and what stays open.",
          ]}
        >
          The dashboard already reads the aging totals and the two accounts on hold, from the same receivable records
          this screen will work through.
        </EmptyState>
      </Panel>
    </>
  );
}
