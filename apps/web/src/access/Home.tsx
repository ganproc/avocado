import { Navigate } from "react-router-dom";
import { Dashboard } from "../routes/Dashboard";
import { useAccess } from "./AccessContext";
import { DESTINATIONS } from "./destinations";
import { Forbidden } from "./Forbidden";

export function Home() {
  const { can } = useAccess();
  if (can("dashboard:view")) return <Dashboard />;
  const first = DESTINATIONS.find((item) => can(item.permission));
  return first ? <Navigate to={first.to} replace /> : <Forbidden />;
}
