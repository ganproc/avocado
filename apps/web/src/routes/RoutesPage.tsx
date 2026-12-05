import { useRoutes } from "../api/queries";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function RoutesPage() {
  const routes = useRoutes();
  const planned = routes.data?.reduce((total, route) => total + route.plannedVisits, 0) ?? 0;

  return (
    <>
      <PageHeader
        title="Route plans"
        meta={
          <>
            Seven routes on the road today, {planned} planned stops, and the load-out each van left with.
          </>
        }
        actions={
          <>
            <Button>Print day sheet</Button>
            <Button variant="primary">Plan a route</Button>
          </>
        }
      />

      <Panel title="Planned routes">
        <EmptyState
          title="Route planning is not built yet"
          items={[
            "Assign outlets to a route day and order the stops by the sequence the rep actually drives.",
            "Record the load-out: what left the depot on the van and what came back.",
            "Close a route with the cash and stock reconciliation for the day.",
          ]}
        >
          Today's seven routes, their stops, states and hour strips are live on the dashboard, read from the same route
          records this screen will manage.
        </EmptyState>
      </Panel>
    </>
  );
}
