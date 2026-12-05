import { ButtonLink, EmptyState, Panel } from "../ui";
import s from "./NotFound.module.css";

export function NotFound() {
  return (
    <Panel title="Not found">
      <EmptyState
        title="That page is not part of the workspace"
        action={
          <ButtonLink to="/" className={s.backLink}>
            Back to the dashboard
          </ButtonLink>
        }
      >
        The address does not match a screen in Avocado. The dashboard is where the working day starts.
      </EmptyState>
    </Panel>
  );
}
