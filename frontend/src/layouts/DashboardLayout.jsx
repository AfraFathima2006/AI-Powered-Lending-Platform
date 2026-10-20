import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { HomeIcon, UserIcon, FileIcon, WalletIcon, CardIcon, LogoutIcon, BellIcon, ChevronIcon } from "../components/icons";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: <HomeIcon /> },
  { to: "/profile", label: "Profile", icon: <UserIcon /> },
  { to: "/profile#kyc", label: "KYC", icon: <FileIcon /> },
  { to: "/loans", label: "Loans", icon: <WalletIcon /> },
  { to: "/payments", label: "Payments", icon: <CardIcon /> },
];

function DashboardLayout() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="navbar-logo-mark">L</span>
          <span>Lending Platform</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) => `sidebar-link ${isActive ? "is-active" : ""}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button className="sidebar-link sidebar-logout" onClick={handleLogout}>
          <LogoutIcon />
          <span>Logout</span>
        </button>
      </aside>

      <div className="dashboard-main">
        <header className="topbar">
          <div className="topbar-spacer" />
          <button className="topbar-icon-btn" aria-label="Notifications">
            <BellIcon />
          </button>

          <div className="topbar-user">
            <button className="topbar-user-btn" onClick={() => setIsDropdownOpen((open) => !open)}>
              <span className="topbar-avatar">{user?.name?.charAt(0) ?? "U"}</span>
              <span>{user?.name}</span>
              <ChevronIcon />
            </button>

            {isDropdownOpen && (
              <div className="topbar-dropdown">
                <NavLink to="/profile" onClick={() => setIsDropdownOpen(false)}>My Profile</NavLink>
                <button onClick={handleLogout}>Logout</button>
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;