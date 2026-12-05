import { EmptyState } from "../ui/EmptyState";
import { Panel } from "../ui/Panel";

export function Outlets() {
  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Outlet master</h1>
          <p className="page-head__meta">
            The 312 outlets on the Cairo North book: channel, credit terms, visit frequency and the rep who owns them.
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn">
            Import outlets
          </button>
          <button type="button" className="btn btn--primary">
            Add outlet
          </button>
        </div>
      </div>

      <Panel title="Outlets">
        <EmptyState
          title="No outlet records are loaded yet"
          items={[
            "Each outlet carries a channel, a credit limit and terms, a visit frequency and a route day.",
            "A new outlet stays provisional until its first delivered order and its trade licence are on file.",
            "The master is what every route plan and every credit decision reads.",
          ]}
        >
          This is the first screen to build once the outlet table lands in the workspace API. Until then the dashboard
          works from route stops, which carry the outlet name and channel only.
        </EmptyState>
      </Panel>
    </>
  );
}
