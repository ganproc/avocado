import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Rail } from "./Rail";
import s from "./AppShell.module.css";

export function AppShell() {
  return (
    <div className={s.shell}>
      <Header className={s.header} />
      <Rail className={s.rail} />
      <main className={s.main}>
        <Outlet />
      </main>
    </div>
  );
}
