import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchCustomers() {
      try {
        const token = localStorage.getItem("admin_access_token");

        const response = await fetch(
          "http://127.0.0.1:8000/api/admin/customers",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to load customers.");
        }

        const data = await response.json();
        setCustomers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchCustomers();
  }, []);

  async function viewCustomer(customerId) {
    try {
      setDetailsLoading(true);
      setError("");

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
        throw new Error("Failed to load customer details.");
      }

      const data = await response.json();
      setSelectedCustomer(data);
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

async function deleteCustomer(customerId, customerName) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${customerName}? This action cannot be undone.`
  );

  if (!confirmed) {
    return;
  }

  try {
    setError("");

    const token = localStorage.getItem("admin_access_token");

    const response = await fetch(
      `http://127.0.0.1:8000/api/admin/customers/${customerId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Failed to delete customer.");
    }

    setCustomers((prevCustomers) =>
      prevCustomers.filter((customer) => customer.id !== customerId)
    );
  } catch (err) {
    setError(err.message);
  }
}

  return (
    <div className="admin-dashboard customers-page">

      {/* Page Header */}
      <header className="dashboard-header">
        <div>
          <p className="admin-eyebrow">Management</p>

          <h1>Customers</h1>

          <p className="dashboard-subtitle">
            View and manage customers onboarded through the lending platform.
          </p>
        </div>
      </header>


      {/* Customer Overview */}
      <section className="customer-overview-card">

        <div className="customer-overview-icon">
          <span>♙</span>
        </div>

        <div className="customer-overview-content">
          <p className="panel-eyebrow">Customer Portfolio</p>

          <h2>All Customers</h2>

          <p>
            Track customers who have completed the onboarding process.
          </p>
        </div>

        <div className="customer-total-card">
          <span className="customer-total-number">
            {customers.length}
          </span>

          <span className="customer-total-label">
            Total Customers
          </span>
        </div>

      </section>


      {/* Customers Table */}
      <section className="dashboard-panel customers-table-panel">

        <div className="customers-table-wrapper">

          {error && (
            <div className="table-empty-state">
              <h3>Unable to load customers</h3>
              <p>{error}</p>
            </div>
          )}

          {!error && loading && (
            <div className="table-empty-state">
              <h3>Loading customers...</h3>
              <p>Please wait while the customer data is loaded.</p>
            </div>
          )}

          {!error && !loading && (
            <table className="customers-table">

              <thead>
                <tr>
                  <th>Customer ID</th>
                  <th>Name</th>
                  <th>Nationality</th>
                  <th>Employment</th>
                  <th>Monthly Income</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {customers.length === 0 ? (
                  <tr>
                    <td colSpan="7">
                      <div className="table-empty-state">
                        <h3>No customers available</h3>
                        <p>
                          Customers will appear here after completing onboarding.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.id}>

                      <td>
                        {customer.id}
                      </td>

                      <td className="customer-name-cell">
                        {customer.full_name}
                      </td>

                      <td>
                        {customer.nationality}
                      </td>

                      <td>
                        {customer.employment_status}
                      </td>

                      <td>
                        {formatIncome(customer.monthly_income)}
                      </td>

                      <td>
                        <span
                          className={`customer-status-badge ${customer.status}`}
                        >
                          <span className="status-dot"></span>
                          {customer.status}
                        </span>
                      </td>

                     <td>
  <div className="customer-action-buttons">
    <button
      type="button"
      className="customer-view-button"
      onClick={() => navigate(`/customers/${customer.id}`)}
    >
      <span>◉</span>
      View
    </button>

    <button
      type="button"
      className="customer-delete-button"
      onClick={() => deleteCustomer(customer.id, customer.full_name)}
    >
      <span>×</span>
      Delete
    </button>
  </div>
</td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>
          )}

        </div>


        {/* Table Footer */}
        {!loading && !error && customers.length > 0 && (
          <div className="customers-table-footer">

            <span>
              Showing 1 to {customers.length} of {customers.length} customers
            </span>

            <div className="pagination-controls">
              <button disabled>‹</button>
              <button className="active">1</button>
              <button disabled>›</button>
            </div>

          </div>
        )}

      </section>


      {/* Customer Details Loading */}
      {detailsLoading && (
        <section className="dashboard-panel customer-details-panel">

          <div className="table-empty-state">
            <h3>Loading customer details...</h3>
            <p>Please wait.</p>
          </div>

        </section>
      )}


      {/* Customer Details */}
      {selectedCustomer && !detailsLoading && (
        <section className="dashboard-panel customer-details-panel">

          <div className="customer-details-header">

            <div>
              <p className="panel-eyebrow">Customer Information</p>

              <h2>Customer Details</h2>
            </div>

            <button
              type="button"
              className="customer-close-button"
              onClick={() => setSelectedCustomer(null)}
            >
              ×
              <span>Close</span>
            </button>

          </div>


          <div className="customer-details-grid">

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Customer ID
              </span>
              <strong>{selectedCustomer.id}</strong>
            </div>

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Lead ID
              </span>
              <strong>{selectedCustomer.lead_id}</strong>
            </div>


            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Full Name
              </span>
              <strong>{selectedCustomer.full_name}</strong>
            </div>

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Date of Birth
              </span>
              <strong>{selectedCustomer.date_of_birth}</strong>
            </div>


            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Nationality
              </span>
              <strong>{selectedCustomer.nationality}</strong>
            </div>

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Employment Status
              </span>
              <strong>{selectedCustomer.employment_status}</strong>
            </div>


            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Employer Name
              </span>
              <strong>{selectedCustomer.employer_name || "—"}</strong>
            </div>

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Monthly Income
              </span>
              <strong>
                {formatIncome(selectedCustomer.monthly_income)}
              </strong>
            </div>


            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Address
              </span>
              <strong>{selectedCustomer.address}</strong>
            </div>

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                City
              </span>
              <strong>{selectedCustomer.city}</strong>
            </div>


            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Country
              </span>
              <strong>{selectedCustomer.country}</strong>
            </div>

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Status
              </span>

              <span
                className={`customer-status-badge ${selectedCustomer.status}`}
              >
                <span className="status-dot"></span>
                {selectedCustomer.status}
              </span>
            </div>


            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Created At
              </span>
              <strong>
                {formatDate(selectedCustomer.created_at)}
              </strong>
            </div>

            <div className="customer-detail-item">
              <span className="customer-detail-label">
                Updated At
              </span>
              <strong>
                {formatDate(selectedCustomer.updated_at)}
              </strong>
            </div>

          </div>

        </section>
      )}

    </div>
  );
}

export default Customers;