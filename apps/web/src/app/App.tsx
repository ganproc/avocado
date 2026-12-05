import { Route, Routes } from "react-router-dom";
import { DayProvider } from "./DayContext";
import { AppShell } from "./AppShell";
import { Dashboard } from "../routes/Dashboard";
import { Orders } from "../routes/Orders";
import { Outlets } from "../routes/Outlets";
import { RoutesPage } from "../routes/RoutesPage";
import { Inventory } from "../routes/Inventory";
import { Collections } from "../routes/Collections";
import { NotFound } from "../routes/NotFound";

export function App() {
  return (
    <DayProvider>
      <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="orders" element={<Orders />} />
        <Route path="outlets" element={<Outlets />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="collections" element={<Collections />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      </Routes>
    </DayProvider>
  );
}
