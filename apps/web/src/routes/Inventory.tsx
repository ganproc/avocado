import { EmptyState } from "../ui/EmptyState";
import { Panel } from "../ui/Panel";
import { useStock } from "../api/queries";

export function Inventory() {
  const stock = useStock();
  const short = stock.data?.filter((row) => row.state === "short").length ?? 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Depot stock</h1>
          <p className="page-head__meta">
            Cover by SKU against the run rate, inbound receipts, and the van reconciliation that closes each route.
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn">
            Book a receipt
          </button>
          <button type="button" className="btn btn--primary">
            Stock count
          </button>
        </div>
      </div>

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
