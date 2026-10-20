import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function CustomerDetails() {
  const { customerId } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCustomer() {
      try {
        const token = localStorage.getItem("admin_access_token");

        const response = await fetch(
          `http://127.0.0.1:8000/api/admin/customers/${customerId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.detail || "Failed to load customer details.");
        }

        const data = await response.json();
        setCustomer(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCustomer();
  }, [customerId]);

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
          <h3>Loading customer details...</h3>
          <p>Please wait while the customer information is loaded.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard">
        <div className="empty-state">
          <h3>Unable to load customer</h3>
          <p>{error}</p>

          <button
            type="button"
            className="customer-close-button"
            onClick={() => navigate("/customers")}
          >
            Back to Customers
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

          <h1>Customer Details</h1>

          <p className="dashboard-subtitle">
            View the complete information for this customer.
          </p>
        </div>

        <button
          type="button"
          className="customer-close-button"
          onClick={() => navigate("/customers")}
        >
          ←
          <span>Back to Customers</span>
        </button>
      </header>

      <section className="dashboard-panel customer-details-panel">
        <div className="customer-details-header">
          <div>
            <p className="panel-eyebrow">Customer Information</p>
            <h2>{customer.full_name}</h2>
          </div>

          <span className={`customer-status-badge ${customer.status}`}>
            <span className="status-dot"></span>
            {customer.status}
          </span>
        </div>

        <div className="customer-details-grid">

          <div className="customer-detail-item">
            <span className="customer-detail-label">Customer ID</span>
            <strong>{customer.id}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Lead ID</span>
            <strong>{customer.lead_id}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Full Name</span>
            <strong>{customer.full_name}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Date of Birth</span>
            <strong>{customer.date_of_birth}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Nationality</span>
            <strong>{customer.nationality}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Employment Status</span>
            <strong>{customer.employment_status}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Employer Name</span>
            <strong>{customer.employer_name || "—"}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Monthly Income</span>
            <strong>{formatIncome(customer.monthly_income)}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Address</span>
            <strong>{customer.address}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">City</span>
            <strong>{customer.city}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Country</span>
            <strong>{customer.country}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Status</span>

            <span className={`customer-status-badge ${customer.status}`}>
              <span className="status-dot"></span>
              {customer.status}
            </span>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Created At</span>
            <strong>{formatDate(customer.created_at)}</strong>
          </div>

          <div className="customer-detail-item">
            <span className="customer-detail-label">Updated At</span>
            <strong>{formatDate(customer.updated_at)}</strong>
          </div>

        </div>
      </section>
    </div>
  );
}

export default CustomerDetails;