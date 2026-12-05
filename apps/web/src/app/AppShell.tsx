import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Rail } from "./Rail";

export function AppShell() {
  return (
    <div className="shell">
      <Header />
      <Rail />
      <main className="shell__main">
        <Outlet />
      </main>
    </div>
  );
}
