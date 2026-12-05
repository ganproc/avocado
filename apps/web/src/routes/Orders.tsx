import { useDay } from "../api/queries";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Orders() {
  const day = useDay();

  return (
    <>
      <PageHeader
        title="Order book"
        meta="Every order written against a route today, with the credit decision that let it through."
        actions={<Button variant="primary">New order</Button>}
      />

      <Panel title="Today's orders" note={day.data ? `${day.data.orders} written` : undefined}>
        <EmptyState
          title="The order book screen is not wired yet"
          items={[
            "Filter by route, rep, channel and status, with the day's totals kept in view.",
            "Open an order to its lines, pricing and the credit check that released or held it.",
            "Held orders queue for the credit desk with the reason recorded on the order.",
          ]}
        >
          The feed behind this screen already exists: the dashboard reads the same order records, so the twelve written
          today, their values and their status are real. What is missing is the working view over them.
        </EmptyState>
      </Panel>
    </>
  );
}
