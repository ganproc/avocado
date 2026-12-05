import { useDay } from "../api/queries";
import { money } from "../domain/format";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Collections() {
  const day = useDay();

  return (
    <>
      <PageHeader
        title="Receivables"
        meta="Aging by outlet, credit holds, promises to pay and the cash applied against each invoice."
        actions={
          <>
            <Button>Record a payment</Button>
            <Button variant="primary">Issue a statement</Button>
          </>
        }
      />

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
