import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Onboarding = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const storedLeadId = sessionStorage.getItem("onboarding_lead_id") || "";
  const [leadId] = useState(storedLeadId);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState(() => ({
    full_name: sessionStorage.getItem("onboarding_lead_name") || user?.name || "",
    date_of_birth: "",
    nationality: sessionStorage.getItem("onboarding_lead_nationality") || "",
    address: "",
    city: "",
    country: "",
    employment_status: sessionStorage.getItem("onboarding_lead_employment") || "",
    employer_name: "",
    monthly_income: sessionStorage.getItem("onboarding_lead_income") || "",
  }));

  useEffect(() => {
    if (!storedLeadId) {
      navigate("/enquiry", { replace: true });
    }
  }, [navigate, storedLeadId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const token = localStorage.getItem("access_token");
    if (!user || !token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/api/customers/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lead_id: Number(leadId),
          ...formData,
          monthly_income: Number(formData.monthly_income),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Failed to complete onboarding");
      }

      sessionStorage.setItem("customer_id", String(data.id));
      setSubmitted(true);
      setMessage("Onboarding completed successfully.");
      navigate("/kyc");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Something went wrong. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="onboarding-page">
        <div className="onboarding-success-card">
          <div className="onboarding-success-icon">✓</div>
          <p className="onboarding-eyebrow">ONBOARDING COMPLETE</p>
          <h1>You are all set.</h1>
          <p>
            Your customer profile has been created successfully. You can now
            continue with the loan application process.
          </p>
         <button
  type="button"
  className="onboarding-primary-btn"
  onClick={() => navigate("/kyc")}
>
  Continue To KYC
</button>
        </div>
      </div>
    );
  }

  return (
    <div className="onboarding-page">
      <div className="onboarding-shell">
        <div className="onboarding-header">
          <p className="onboarding-eyebrow">ONBOARDING PROCESS</p>
          <h1>Complete your profile</h1>
          <p>
            We already have the details from your enquiry. Please complete the
            remaining information so we can create your customer profile.
          </p>
        </div>

        <form className="onboarding-form" onSubmit={handleSubmit}>
          <div className="onboarding-section">
            <div className="onboarding-section-title">
              <span>01</span>
              <div>
                <h2>Personal Details</h2>
                <p>Confirm your basic information.</p>
              </div>
            </div>

            <div className="onboarding-grid">
              <div className="onboarding-field onboarding-field-full">
                <label>Full Name</label>
                <input name="full_name" value={formData.full_name} onChange={handleChange} required />
              </div>

              <div className="onboarding-field">
                <label>Date of Birth</label>
                <input type="date" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} required />
              </div>

              <div className="onboarding-field">
                <label>Nationality</label>
                <input name="nationality" value={formData.nationality} onChange={handleChange} required />
              </div>
            </div>
          </div>

          <div className="onboarding-section">
            <div className="onboarding-section-title">
              <span>02</span>
              <div>
                <h2>Address Details</h2>
                <p>Tell us where you currently reside.</p>
              </div>
            </div>

            <div className="onboarding-grid">
              <div className="onboarding-field onboarding-field-full">
                <label>Address</label>
                <textarea name="address" value={formData.address} onChange={handleChange} required rows="3" />
              </div>

              <div className="onboarding-field">
                <label>City</label>
                <input name="city" value={formData.city} onChange={handleChange} required />
              </div>

              <div className="onboarding-field">
                <label>Country</label>
                <input name="country" value={formData.country} onChange={handleChange} required />
              </div>
            </div>
          </div>

          <div className="onboarding-section">
            <div className="onboarding-section-title">
              <span>03</span>
              <div>
                <h2>Employment Details</h2>
                <p>Review your employment and income information.</p>
              </div>
            </div>

            <div className="onboarding-grid">
              <div className="onboarding-field">
                <label>Employment Status</label>
                <input name="employment_status" value={formData.employment_status} readOnly />
              </div>

              <div className="onboarding-field">
                <label>Monthly Income</label>
                <input type="number" name="monthly_income" value={formData.monthly_income} onChange={handleChange} min="0" required />
              </div>

              <div className="onboarding-field onboarding-field-full">
                <label>Employer Name</label>
                <input name="employer_name" value={formData.employer_name} onChange={handleChange} placeholder="Enter your employer name" />
              </div>
            </div>
          </div>

          {message && <p className="onboarding-message">{message}</p>}

          <div className="onboarding-actions">
            <button type="button" className="onboarding-secondary-btn" onClick={() => navigate("/enquiry")}>
              Back
            </button>
            <button type="submit" className="onboarding-primary-btn">
              Complete Onboarding
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
