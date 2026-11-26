import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types";

interface NavItem {
  to: string;
  label: string;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { to: "/profile", label: "Profile", roles: ["admin", "manager", "member"] },
  { to: "/items", label: "Items", roles: ["admin", "manager", "member"] },
  { to: "/users", label: "Users", roles: ["admin", "manager"] },
  { to: "/metrics", label: "Metrics", roles: ["admin", "manager"] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role)
  );

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span>Evios RBAC</span>
        </div>
        <nav className="sidebar-nav" aria-label="Primary">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav-link${isActive ? " active" : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-summary">
            <span className={`badge badge-${user.role}`}>{user.role}</span>
            <span className="user-email">{user.email}</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
