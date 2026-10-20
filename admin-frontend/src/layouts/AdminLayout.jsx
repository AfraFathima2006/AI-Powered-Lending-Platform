import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

function AdminLayout() {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const adminUser = JSON.parse(
    localStorage.getItem("admin_user") || "{}"
  );

  function logout() {
    localStorage.removeItem("admin_access_token");
    localStorage.removeItem("admin_user");
    navigate("/login");
  }

  const navigation = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: "⌂",
    },
    {
      label: "Leads",
      path: "/leads",
      icon: "♙",
    },
    {
      label: "Customers",
      path: "/customers",
      icon: "♙",
    },
    {
      label: "KYC Management",
      path: "/kyc",
      icon: "▢",
    },
    {
      label: "Loan Applications",
      path: "/loans",
      icon: "▤",
    },
    {
      label: "Fraud Alerts",
      path: "/fraud",
      icon: "△",
    },
    {
      label: "Repayments",
      path: "/repayments",
      icon: "ↄ",
    },
    {
      label: "Reports",
      path: "/reports",
      icon: "▥",
    },
    {
      label: "Settings",
      path: "/settings",
      icon: "⚙",
    },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <span>AI</span>
          </div>

          <div className="brand-text">
            <strong>AI LENDING</strong>
            <span>PLATFORM</span>
          </div>
        </div>

        <nav className="sidebar-navigation">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-profile">
          <button
            type="button"
            className="sidebar-profile-button"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className="profile-avatar">
              {(adminUser.name || "A").charAt(0).toUpperCase()}
            </div>

            <div className="profile-summary">
              <strong>{adminUser.name || "Admin User"}</strong>
              <span>Administrator</span>
            </div>

            <span className="profile-chevron">
              {profileOpen ? "⌃" : "⌄"}
            </span>
          </button>

          {profileOpen && (
            <div className="profile-menu">
              <div className="profile-menu-header">
                <div className="profile-avatar large">
                  {(adminUser.name || "A").charAt(0).toUpperCase()}
                </div>

                <div>
                  <strong>{adminUser.name || "Admin User"}</strong>
                  <span>
                    {adminUser.email || "admin@ailending.com"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/profile")}
              >
                <span>♙</span>
                Profile
              </button>

              <button
                type="button"
                onClick={() => navigate("/settings")}
              >
                <span>⚙</span>
                Settings
              </button>

              <button type="button">
                <span>?</span>
                Help & Support
              </button>

              <div className="profile-menu-divider"></div>

              <button
                type="button"
                className="logout-button"
                onClick={logout}
              >
                <span>↪</span>
                Logout
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="menu-button">
            ☰
          </button>

          <div className="topbar-actions">
            <button type="button" className="notification-button">
              ♧
              <span className="notification-count">3</span>
            </button>

            <button
              type="button"
              className="topbar-profile"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <div className="profile-avatar">
                {(adminUser.name || "A").charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{adminUser.name || "Admin User"}</strong>
                <span>Administrator</span>
              </div>

              <span>⌄</span>
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;