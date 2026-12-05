import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Outlets() {
  return (
    <>
      <PageHeader
        title="Outlet master"
        meta="The 312 outlets on the Cairo North book: channel, credit terms, visit frequency and the rep who owns them."
        actions={
          <>
            <Button>Import outlets</Button>
            <Button variant="primary">Add outlet</Button>
          </>
        }
      />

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
