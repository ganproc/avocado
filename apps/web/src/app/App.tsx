import { Route, Routes } from "react-router-dom";
import { AccessProvider, Home, RequirePermission } from "../access";
import { DayProvider } from "./DayContext";
import { AppShell } from "./AppShell";
import { Orders } from "../routes/Orders";
import { Outlets } from "../routes/Outlets";
import { RoutesPage } from "../routes/RoutesPage";
import { Inventory } from "../routes/Inventory";
import { Collections } from "../routes/Collections";
import { Users } from "../routes/access/Users";
import { Roles } from "../routes/access/Roles";
import { NotFound } from "../routes/NotFound";

export function App() {
  return (
    <DayProvider>
      <AccessProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="orders" element={<RequirePermission permission="orders:view"><Orders /></RequirePermission>} />
            <Route path="outlets" element={<RequirePermission permission="outlets:view"><Outlets /></RequirePermission>} />
            <Route path="routes" element={<RequirePermission permission="routes:view"><RoutesPage /></RequirePermission>} />
            <Route path="inventory" element={<RequirePermission permission="inventory:view"><Inventory /></RequirePermission>} />
            <Route path="collections" element={<RequirePermission permission="collections:view"><Collections /></RequirePermission>} />
            <Route path="access/users" element={<RequirePermission permission="users:view"><Users /></RequirePermission>} />
            <Route path="access/roles" element={<RequirePermission permission="roles:view"><Roles /></RequirePermission>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AccessProvider>
    </DayProvider>
  );
}
