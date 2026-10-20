import { useEffect, useState } from "react";

function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchLeads() {
      try {
        const token = localStorage.getItem("admin_access_token");

        const response = await fetch(
          "http://127.0.0.1:8000/api/admin/leads",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Failed to load leads.");
        }

        setLeads(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchLeads();
  }, []);

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <div>
          <p className="admin-eyebrow">Management</p>
          <h1>Leads</h1>
          <p className="dashboard-subtitle">
            View and manage customer enquiries captured through the platform.
          </p>
        </div>
      </header>

      <section className="dashboard-panel leads-panel">
        <div className="panel-header">
          <div>
            <p className="panel-eyebrow">Lead Pipeline</p>
            <h2>All Leads</h2>
          </div>

          <span className="lead-count">
            {leads.length} {leads.length === 1 ? "Lead" : "Leads"}
          </span>
        </div>

        {loading && (
          <div className="table-empty-state">
            <h3>Loading leads...</h3>
          </div>
        )}

        {error && (
          <div className="table-empty-state">
            <h3>Unable to load leads</h3>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && leads.length === 0 && (
          <div className="table-empty-state">
            <h3>No leads available</h3>
            <p>
              Customer enquiries will appear here once they are submitted.
            </p>
          </div>
        )}

        {!loading && !error && leads.length > 0 && (
          <div className="leads-table-wrapper">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Nationality</th>
                  <th>Employment</th>
                  <th>Monthly Income</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td>{lead.name}</td>
                    <td>{lead.mobile_number}</td>
                    <td>{lead.email}</td>
                    <td>{lead.nationality}</td>
                    <td>{lead.employment_status}</td>
                    <td>{lead.monthly_income}</td>
                    <td>{lead.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Leads;