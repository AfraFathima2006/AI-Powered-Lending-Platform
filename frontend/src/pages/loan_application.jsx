import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoanApplication = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const customerId = sessionStorage.getItem("customer_id");

  const [formData, setFormData] = useState({
    loan_type: "",
    loan_amount: "",
    loan_term: "",
    purpose: "",
  });

  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const token = localStorage.getItem("access_token");

    if (!user || !token) {
      navigate("/login", { replace: true });
      return;
    }

    if (!customerId) {
      setMessage(
        "Customer profile not found. Please complete onboarding first."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:8000/api/loan-applications/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            customer_id: Number(customerId),
            ...formData,
            loan_amount: Number(formData.loan_amount),
            loan_term: Number(formData.loan_term),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Failed to submit loan application"
        );
      }

      sessionStorage.setItem(
        "loan_application_id",
        String(data.application_id || data.id)
      );

      setSubmitted(true);
    } catch (error) {
      console.error(error);
      setMessage(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="onboarding-page">
        <div className="onboarding-success-card">
          <div className="onboarding-success-icon">✓</div>

          <p className="onboarding-eyebrow">
            APPLICATION SUBMITTED
          </p>

          <h1>Application received.</h1>

          <p>
            Your loan application has been submitted successfully.
            Our system can now proceed with the next stage of processing.
          </p>

          <button
            type="button"
            className="onboarding-primary-btn"
            onClick={() => navigate("/")}
          >
            Back To Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="onboarding-page">
      <div className="onboarding-shell">

        <div className="onboarding-header">
          <p className="onboarding-eyebrow">
            LOAN APPLICATION
          </p>

          <h1>Apply for a loan</h1>

          <p>
            Provide your loan requirements to continue with the
            application process.
          </p>
        </div>

        <form
          className="onboarding-form"
          onSubmit={handleSubmit}
        >

          <div className="onboarding-section">

            <div className="onboarding-section-title">
              <span>01</span>

              <div>
                <h2>Loan Details</h2>
                <p>Select your loan requirements.</p>
              </div>
            </div>

            <div className="onboarding-grid">

              <div className="onboarding-field">
                <label>Loan Type</label>

                <select
                  name="loan_type"
                  value={formData.loan_type}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select loan type
                  </option>

                  <option value="Personal Loan">
                    Personal Loan
                  </option>

                  <option value="Home Loan">
                    Home Loan
                  </option>

                  <option value="Vehicle Loan">
                    Vehicle Loan
                  </option>

                  <option value="Education Loan">
                    Education Loan
                  </option>

                  <option value="Business Loan">
                    Business Loan
                  </option>
                </select>
              </div>

              <div className="onboarding-field">
                <label>Loan Amount</label>

                <input
                  type="number"
                  name="loan_amount"
                  value={formData.loan_amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  min="1"
                  required
                />
              </div>

              <div className="onboarding-field">
                <label>Loan Term</label>

                <select
                  name="loan_term"
                  value={formData.loan_term}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select term
                  </option>

                  <option value="1">1 Year</option>
                  <option value="2">2 Years</option>
                  <option value="3">3 Years</option>
                  <option value="5">5 Years</option>
                  <option value="7">7 Years</option>
                  <option value="10">10 Years</option>
                  <option value="15">15 Years</option>
                  <option value="20">20 Years</option>
                </select>
              </div>

              <div className="onboarding-field onboarding-field-full">
                <label>Purpose of Loan</label>

                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  placeholder="Briefly describe the purpose of the loan"
                  rows="4"
                  required
                />
              </div>

            </div>
          </div>

          {message && (
            <p className="onboarding-message">
              {message}
            </p>
          )}

          <div className="onboarding-actions">

            <button
              type="button"
              className="onboarding-secondary-btn"
              onClick={() => navigate("/onboarding")}
            >
              Back
            </button>

            <button
              type="submit"
              className="onboarding-primary-btn"
              disabled={loading}
            >
              {loading
                ? "Submitting..."
                : "Submit Loan Application"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
};

export default LoanApplication;