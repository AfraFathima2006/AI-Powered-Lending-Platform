import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Enquiry = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    nationality: "",
    employment_status: "",
    monthly_income: "",
  });

  const [message, setMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const token = localStorage.getItem("access_token");

      if (!user || !token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch("http://localhost:8000/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          mobile_number: formData.mobile,
          email: formData.email,
          nationality: formData.nationality,
          employment_status: formData.employment_status,
          monthly_income: Number(formData.monthly_income),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit enquiry");
      }

      const data = await response.json();

      // Keep the lead connected to the onboarding process.
      sessionStorage.setItem("onboarding_lead_id", String(data.lead_id));
      sessionStorage.setItem("onboarding_lead_name", formData.name);
      sessionStorage.setItem("onboarding_lead_nationality", formData.nationality);
      sessionStorage.setItem("onboarding_lead_employment", formData.employment_status);
      sessionStorage.setItem("onboarding_lead_income", String(formData.monthly_income));

      setFormData({
        name: "",
        mobile: "",
        email: "",
        nationality: "",
        employment_status: "",
        monthly_income: "",
      });

      setShowSuccessModal(true);
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong. Please try again.");
    }
  };

  const goToOnboarding = () => {
    setShowSuccessModal(false);
    navigate("/onboarding");
  };

  return (
    <div className="enquiry-page">
      <div className="enquiry-card">
        <button
          type="button"
          className="enquiry-close"
          onClick={() => navigate("/")}
          aria-label="Close enquiry"
        >
          ×
        </button>

        <h1>Loan Enquiry</h1>
        <p className="enquiry-subtitle">
          Please provide your details to begin your loan enquiry.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Mobile Number</label>
            <input
              type="tel"
              name="mobile"
              placeholder="Enter your mobile number"
              value={formData.mobile}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Nationality</label>
            <input
              type="text"
              name="nationality"
              placeholder="Enter your nationality"
              value={formData.nationality}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Employment Status</label>
            <select
              name="employment_status"
              value={formData.employment_status}
              onChange={handleChange}
              required
            >
              <option value="">Select employment status</option>
              <option value="Employed">Employed</option>
              <option value="Self Employed">Self Employed</option>
              <option value="Unemployed">Unemployed</option>
            </select>
          </div>

          <div className="form-group">
            <label>Monthly Income</label>
            <input
              type="number"
              name="monthly_income"
              placeholder="Enter your monthly income"
              value={formData.monthly_income}
              onChange={handleChange}
              required
              min="0"
            />
          </div>

          <button type="submit" className="submit-btn">
            Submit Enquiry
          </button>

          {message && <p className="form-message">{message}</p>}
        </form>
      </div>

      {showSuccessModal && (
        <div className="enquiry-success-overlay" role="dialog" aria-modal="true">
          <div className="enquiry-success-modal">
            <button
              type="button"
              className="enquiry-success-close"
              onClick={() => setShowSuccessModal(false)}
              aria-label="Close success message"
            >
              ×
            </button>

            <div className="enquiry-success-icon">✓</div>
            <p className="enquiry-success-eyebrow">ENQUIRY SUBMITTED</p>
            <h2>Thank you for your interest.</h2>
            <p className="enquiry-success-text">
              Your enquiry has been successfully submitted. Continue to the
              onboarding process to complete your application details.
            </p>

            <button
              type="button"
              className="enquiry-onboarding-btn"
              onClick={goToOnboarding}
            >
              Go To Onboarding Process
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Enquiry;
