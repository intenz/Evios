import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import RoleGuard from "./components/RoleGuard";
import ItemsPage from "./pages/ItemsPage";
import LoginPage from "./pages/LoginPage";
import MetricsPage from "./pages/MetricsPage";
import ProfilePage from "./pages/ProfilePage";
import UsersPage from "./pages/UsersPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RoleGuard allowedRoles={["admin", "manager", "member"]}>
            <Layout />
          </RoleGuard>
        }
      >
        <Route index element={<Navigate to="/profile" replace />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/items" element={<ItemsPage />} />
        <Route
          path="/users"
          element={
            <RoleGuard allowedRoles={["admin", "manager"]}>
              <UsersPage />
            </RoleGuard>
          }
        />
        <Route
          path="/metrics"
          element={
            <RoleGuard allowedRoles={["admin", "manager"]}>
              <MetricsPage />
            </RoleGuard>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/profile" replace />} />
    </Routes>
  );
}
