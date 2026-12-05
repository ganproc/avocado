import { Link } from "react-router-dom";
import { EmptyState } from "../ui/EmptyState";
import { Panel } from "../ui/Panel";

export function NotFound() {
  return (
    <Panel title="Not found">
      <EmptyState
        title="That page is not part of the workspace"
        action={
          <Link className="btn" to="/" style={{ marginTop: 8 }}>
            Back to the dashboard
          </Link>
        }
      >
        The address does not match a screen in Avocado. The dashboard is where the working day starts.
      </EmptyState>
    </Panel>
  );
}
