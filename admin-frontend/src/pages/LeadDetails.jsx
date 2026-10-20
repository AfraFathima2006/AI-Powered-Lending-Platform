import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function LeadDetails() {
  const { leadId } = useParams();
  const navigate = useNavigate();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchLead() {
      try {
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
        setLead(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchLead();
  }, [leadId]);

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

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="empty-state">
          <h3>Loading lead details...</h3>
          <p>Please wait while the lead information is loaded.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="empty-state">
          <h3>Unable to load lead</h3>
          <p>{error}</p>

          <button
            type="button"
            className="customer-close-button"
            onClick={() => navigate("/leads")}
          >
            Back to Leads
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard lead-details-page">
      <header className="dashboard-header">
        <div>
          <p className="admin-eyebrow">Management</p>
          <h1>Lead Details</h1>
          <p className="dashboard-subtitle">
            View the complete information for this customer enquiry.
          </p>
        </div>

        <button
          type="button"
          className="customer-close-button"
          onClick={() => navigate("/leads")}
        >
          ←
          <span>Back to Leads</span>
        </button>
      </header>

      <section className="dashboard-panel customer-details-panel">
        <div className="customer-details-header">
          <div>
            <p className="panel-eyebrow">Lead Information</p>
            <h2>{lead.name}</h2>
          </div>

          <span
            className={`customer-status-badge ${lead.status}`}
          >
            <span className="status-dot"></span>
            {lead.status}
          </span>
        </div>

        <div className="customer-details-grid">
          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Lead ID
            </span>
            <strong>{lead.id}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Name
            </span>
            <strong>{lead.name}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Mobile Number
            </span>
            <strong>{lead.mobile_number}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Email
            </span>
            <strong>{lead.email}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Nationality
            </span>
            <strong>{lead.nationality}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Employment Status
            </span>
            <strong>{lead.employment_status}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Monthly Income
            </span>
            <strong>
              {formatIncome(lead.monthly_income)}
            </strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Status
            </span>
            <span
              className={`customer-status-badge ${lead.status}`}
            >
              <span className="status-dot"></span>
              {lead.status}
            </span>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Created At
            </span>
            <strong>
              {formatDate(lead.created_at)}
            </strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">
              Updated At
            </span>
            <strong>
              {formatDate(lead.updated_at)}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LeadDetails;