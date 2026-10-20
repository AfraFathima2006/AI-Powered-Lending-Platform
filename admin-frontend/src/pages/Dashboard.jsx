import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Dashboard() {
  const adminUser = JSON.parse(
    localStorage.getItem("admin_user") || "{}"
  );

  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const token = localStorage.getItem("admin_access_token");

        const response = await fetch(
          "http://127.0.0.1:8000/api/admin/dashboard",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load dashboard data.");
        }

        const data = await response.json();
        setDashboard(data);
      } catch (err) {
        setError(err.message);
      }
    }

    fetchDashboard();
  }, []);

  const totalLeads = dashboard?.leads?.total ?? 0;
  const totalCustomers = dashboard?.customers?.total ?? 0;
  const totalLoans = dashboard?.loans?.total ?? 0;
  const totalKyc = dashboard?.kyc?.total ?? 0;

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="empty-state">
          <h3>Unable to load dashboard</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <div>
          <p className="admin-eyebrow">Administration</p>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Overview of your lending platform.
          </p>
        </div>

        <div className="admin-user">
          <div className="admin-avatar">
            {(adminUser.name || "A").charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{adminUser.name || "Administrator"}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </header>

      <section className="stats-grid">

        {/* TOTAL LEADS */}
        <Link to="/leads" className="stat-card">
          <span className="stat-label">Total Leads</span>
          <strong className="stat-value">{totalLeads}</strong>
          <span className="stat-note">All captured leads</span>
        </Link>

        {/* CUSTOMERS */}
        <Link to="/customers" className="stat-card">
          <span className="stat-label">Customers</span>
          <strong className="stat-value">{totalCustomers}</strong>
          <span className="stat-note">Registered customers</span>
        </Link>

        {/* LOAN APPLICATIONS */}
        <div className="stat-card">
          <span className="stat-label">Loan Applications</span>
          <strong className="stat-value">{totalLoans}</strong>
          <span className="stat-note">Applications received</span>
        </div>

        {/* KYC */}
        <div className="stat-card">
          <span className="stat-label">KYC Verification</span>
          <strong className="stat-value">{totalKyc}</strong>
          <span className="stat-note">Documents submitted</span>
        </div>

      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">Pipeline</p>
              <h2>Loan Applications</h2>
            </div>
          </div>

          <div className="empty-state">
            <h3>
              {totalLoans === 0
                ? "No loan applications yet"
                : `${totalLoans} loan application${
                    totalLoans === 1 ? "" : "s"
                  } received`}
            </h3>

            <p>
              Loan applications submitted by customers will appear here.
            </p>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">Activity</p>
              <h2>Recent Activity</h2>
            </div>
          </div>

          <div className="empty-state">
            <h3>No recent activity</h3>
            <p>
              Platform activity will be displayed here as customers progress
              through the lending journey.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;