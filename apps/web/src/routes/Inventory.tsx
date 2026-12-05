import { useStock } from "../api/queries";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Inventory() {
  const stock = useStock();
  const short = stock.data?.filter((row) => row.state === "short").length ?? 0;

  return (
    <>
      <PageHeader
        title="Depot stock"
        meta="Cover by SKU against the run rate, inbound receipts, and the van reconciliation that closes each route."
        actions={
          <>
            <Button>Book a receipt</Button>
            <Button variant="primary">Stock count</Button>
          </>
        }
      />

      <Panel title="Cover and movement" note={stock.data ? `${short} SKUs under five days` : undefined}>
        <EmptyState
          title="The stock ledger is not built yet"
          items={[
            "Cover days per SKU against a trailing run rate, with the inbound that changes it.",
            "Van stock: load-out, sales, returns and damage reconciled at route close.",
            "Short SKUs feed the allocation decision when supply cannot cover every route.",
          ]}
        >
          The ten SKUs on the dashboard carry real cover figures today; this screen adds the movements behind them.
        </EmptyState>
      </Panel>
    </>
  );
}
