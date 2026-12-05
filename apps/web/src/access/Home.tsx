import { Navigate } from "react-router-dom";
import { Dashboard } from "../routes/Dashboard";
import { useAccess } from "./AccessContext";
import { DESTINATIONS } from "./destinations";
import { Forbidden } from "./Forbidden";

/**
 * The index route. The dashboard for whoever may read it; otherwise the first
 * destination they can open; otherwise the Forbidden screen.
 */
export function Home() {
  const { can } = useAccess();
  if (can("dashboard:view")) return <Dashboard />;
  const first = DESTINATIONS.find((item) => can(item.permission));
  return first ? <Navigate to={first.to} replace /> : <Forbidden />;
}
