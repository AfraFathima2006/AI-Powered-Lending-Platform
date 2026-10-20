import { useEffect, useState } from "react";

function Leads() {
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [searchActive, setSearchActive] = useState(false);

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

        if (!response.ok) {
          throw new Error("Failed to load leads.");
        }

        const data = await response.json();
        setLeads(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchLeads();
  }, []);

  async function viewLead(leadId) {
    try {
      setDetailsLoading(true);
      setError("");

      const token = localStorage.getItem("admin_access_token");

      const response = await fetch(
        `http://127.0.0.1:8000/api/admin/leads/${leadId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load lead details.");
      }

      const data = await response.json();
      setSelectedLead(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }
  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatIncome(income) {
    if (income === null || income === undefined) return "—";

    return new Intl.NumberFormat("en-IN").format(income);
  }
const displayedLeads = searchTerm.trim()
  ? leads.filter((lead) => {
      const search = searchTerm.toLowerCase().trim();

      return (
        lead.name?.toLowerCase().includes(search) ||
        lead.email?.toLowerCase().includes(search) ||
        String(lead.mobile_number || "").includes(search) ||
        lead.nationality?.toLowerCase().includes(search) ||
        lead.employment_status?.toLowerCase().includes(search) ||
        lead.status?.toLowerCase().includes(search)
      );
    })
  : leads;
  return (
    <div className="admin-dashboard leads-page">

      {/* Page Header */}
    <header className="dashboard-header">
  <div>
    <p className="admin-eyebrow">Management</p>

    <h1>Leads</h1>

    <p className="dashboard-subtitle">
      View and manage customer enquiries captured through the platform.
    </p>
  </div>

</header>

      {/* Lead Overview */}
      <section className="lead-overview-card">

      {!searchActive ? (
  <button
    type="button"
    className="lead-overview-icon"
    onClick={() => setSearchActive(true)}
    aria-label="Search leads"
    title="Search leads"
  >
    <span>⌕</span>
  </button>
) : (
  <div className="leads-search-expanded">
    <span className="leads-search-icon">⌕</span>

    <input
      type="text"
      autoFocus
      placeholder="Search leads..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />

    <button
      type="button"
      className="leads-search-close"
      onClick={() => {
        setSearchTerm("");
        setSearchActive(false);
      }}
      aria-label="Close search"
      title="Close search"
    >
      ×
    </button>
  </div>
)}
        <div className="lead-overview-content">
          <p className="panel-eyebrow">Lead Pipeline</p>

          <h2>All Leads</h2>

          <p>
            Track and manage all incoming customer enquiries.
          </p>
        </div>

      <div className="lead-total-card">
  <span className="lead-total-number">
    {displayedLeads.length}
  </span>

  <span className="lead-total-label">
    {searchActive ? "Matching Leads" : "Total Leads"}
  </span>
  </div>
      </section>


      {/* Leads Table */}
      <section className="dashboard-panel leads-table-panel">

        <div className="leads-table-wrapper">

          {error && (
            <div className="table-empty-state">
              <h3>Unable to load leads</h3>
              <p>{error}</p>
            </div>
          )}

          {!error && loading && (
            <div className="table-empty-state">
              <h3>Loading leads...</h3>
              <p>Please wait while the lead data is loaded.</p>
            </div>
          )}

          {!error && !loading && (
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
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {displayedLeads.length === 0 ? (
                  <tr>
                    <td colSpan="8">
                      <div className="table-empty-state">
                        <h3>
  {searchActive ? "No matching leads" : "No leads available"}
</h3>  
<p>
  {searchActive
    ? "Try a different name, email, mobile number, nationality, employment status, or lead status."
    : "Customer enquiries will appear here once they are submitted."}
</p>
                      <p>
                          Customer enquiries will appear here once they are
                          submitted.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  displayedLeads.map((lead) => (
                    <tr key={lead.id}>

                      <td className="lead-name-cell">
                        {lead.name}
                      </td>

                      <td>
                        {lead.mobile_number}
                      </td>

                      <td className="lead-email-cell">
                        {lead.email}
                      </td>

                      <td>
                        {lead.nationality}
                      </td>

                      <td>
                        {lead.employment_status}
                      </td>

                      <td>
                        {formatIncome(lead.monthly_income)}
                      </td>

                      <td>
                        <span
                          className={`lead-status-badge ${lead.status}`}
                        >
                          <span className="status-dot"></span>
                          {lead.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="lead-view-button"
                          onClick={() => viewLead(lead.id)}
                        >
                          <span>◉</span>
                          View
                        </button>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>
          )}

        </div>


        {/* Table Footer */}
        {!loading && !error && leads.length > 0 && (
          <div className="leads-table-footer">

            <span>
              Showing 1 to {leads.length} of {leads.length} leads
            </span>

            <div className="pagination-controls">
              <button disabled>‹</button>
              <button className="active">1</button>
              <button disabled>›</button>
            </div>

          </div>
        )}

      </section>


      {/* Lead Details */}
      {detailsLoading && (
        <section className="dashboard-panel lead-details-panel">

          <div className="table-empty-state">
            <h3>Loading lead details...</h3>
            <p>Please wait.</p>
          </div>

        </section>
      )}


      {selectedLead && !detailsLoading && (
        <section className="dashboard-panel lead-details-panel">

          <div className="lead-details-header">

            <div>
              <p className="panel-eyebrow">Lead Information</p>

              <h2>Lead Details</h2>
            </div>

            <button
              type="button"
              className="lead-close-button"
              onClick={() => setSelectedLead(null)}
            >
              ×
              <span>Close</span>
            </button>

          </div>


          <div className="lead-details-grid">

            <div className="lead-detail-item">
              <span className="lead-detail-label">Lead ID</span>
              <strong>{selectedLead.id}</strong>
            </div>

            <div className="lead-detail-item">
              <span className="lead-detail-label">
                Employment Status
              </span>
              <strong>{selectedLead.employment_status}</strong>
            </div>


            <div className="lead-detail-item">
              <span className="lead-detail-label">Name</span>
              <strong>{selectedLead.name}</strong>
            </div>

            <div className="lead-detail-item">
              <span className="lead-detail-label">
                Monthly Income
              </span>
              <strong>
                {formatIncome(selectedLead.monthly_income)}
              </strong>
            </div>


            <div className="lead-detail-item">
              <span className="lead-detail-label">Mobile</span>
              <strong>{selectedLead.mobile_number}</strong>
            </div>

        <div className="lead-detail-item">
  <span className="lead-detail-label">Status</span>

  <strong className={`lead-status-display ${selectedLead.status}`}>
    {selectedLead.status}
  </strong>
</div>
          

            <div className="lead-detail-item">
              <span className="lead-detail-label">Email</span>
              <strong>{selectedLead.email}</strong>
            </div>

            <div className="lead-detail-item">
              <span className="lead-detail-label">Created At</span>
              <strong>
                {formatDate(selectedLead.created_at)}
              </strong>
            </div>


            <div className="lead-detail-item">
              <span className="lead-detail-label">Nationality</span>
              <strong>{selectedLead.nationality}</strong>
            </div>

            <div className="lead-detail-item">
              <span className="lead-detail-label">Updated At</span>
              <strong>
                {formatDate(selectedLead.updated_at)}
              </strong>
            </div>

          </div>

        </section>
      )}

    </div>
  );
}

export default Leads;