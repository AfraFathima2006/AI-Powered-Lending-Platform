import { useState } from "react";
import { useNavigate } from "react-router-dom";

const KYC = () => {
  const navigate = useNavigate();

  const [documentType, setDocumentType] = useState("");
  const [documentFile, setDocumentFile] = useState(null);
  const [message, setMessage] = useState("");
  const customerId = sessionStorage.getItem("customer_id");

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setDocumentFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setDocumentFile(null);
      setMessage("Please upload a JPG, PNG, or PDF file.");
      return;
    }

    setDocumentFile(file);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerId) {
      setMessage(
        "Your onboarding session could not be found. Please complete onboarding again."
      );
      return;
    }

    if (!documentType) {
      setMessage("Please select a document type.");
      return;
    }

    if (!documentFile) {
      setMessage("Please upload your identity document.");
      return;
    }

    try {
      setMessage("Uploading your document...");

      const formData = new FormData();

      formData.append("customer_id", customerId);
      formData.append("document_type", documentType);
      formData.append("document", documentFile);

      const response = await fetch(
        "http://localhost:8000/api/kyc/documents",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "access_token"
            )}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to upload KYC document"
        );
      }

      setMessage(
        "Document uploaded successfully. Verification submitted."
      );

      console.log("KYC response:", data);

      sessionStorage.setItem(
        "kyc_document_id",
        String(data.id)
      );

     setTimeout(() => {
  navigate("/face-verification");
}, 800);

    } catch (error) {
      console.error("KYC upload error:", error);

      setMessage(
        error.message || "Something went wrong while uploading."
      );
    }
  };

  return (
    <div className="kyc-page">
      <div className="kyc-overlay">
        <div className="kyc-modal">

          {/* Header */}
          <div className="kyc-modal-header">
            <div>
              <span className="kyc-eyebrow">DIGITAL KYC</span>
              <h1>Verify your identity</h1>
              <p>
                Complete your identity verification securely to continue
                with your loan application.
              </p>
            </div>

            <button
              type="button"
              className="kyc-close-btn"
              onClick={() => navigate("/onboarding")}
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {/* Progress */}
          <div className="kyc-progress">
            <div className="kyc-progress-item active">
              <span>1</span>
              <p>Select Document</p>
            </div>

            <div className="kyc-progress-line" />

            <div className="kyc-progress-item">
              <span>2</span>
              <p>Upload</p>
            </div>

            <div className="kyc-progress-line" />

            <div className="kyc-progress-item">
              <span>3</span>
              <p>Verification</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            {/* Document selection */}
            <section className="kyc-section">
              <div className="kyc-section-title">
                <div className="kyc-number">01</div>

                <div>
                  <h2>Identity Document</h2>
                  <p>
                    Select the document you want to use for verification.
                  </p>
                </div>
              </div>

              <div className="kyc-field">
                <label htmlFor="documentType">
                  Document Type
                </label>

                <select
                  id="documentType"
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                >
                  <option value="">Select document type</option>
                  <option value="Passport">Passport</option>
                  <option value="Emirates ID">Emirates ID</option>
                  <option value="Driving License">
                    Driving License
                  </option>
                  <option value="Aadhaar">Aadhaar Card</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>
            </section>

            {/* Upload */}
            <section className="kyc-section">
              <div className="kyc-section-title">
                <div className="kyc-number">02</div>

                <div>
                  <h2>Upload Document</h2>
                  <p>
                    Upload a clear image or PDF of your selected document.
                  </p>
                </div>
              </div>

              <label className="kyc-upload-box">

                <div className="kyc-upload-icon">
                  ↑
                </div>

                <h3>
                  {documentFile
                    ? "Document selected"
                    : "Upload your document"}
                </h3>

                <p>
                  {documentFile
                    ? documentFile.name
                    : "Drag and drop your file here or click to browse"}
                </p>

                <span>
                  Supported formats: JPG, PNG, PDF
                </span>

                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                />

                <div className="kyc-browse-btn">
                  Choose File
                </div>
              </label>
            </section>

            {/* OCR information */}
            <section className="kyc-info-box">
              <div className="kyc-info-icon">✓</div>

              <div>
                <h3>Automatic information extraction</h3>
                <p>
                  Once your document is uploaded, the system will securely
                  extract the required information using OCR for verification.
                </p>
              </div>
            </section>

            {/* Message */}
            {message && (
              <div className="kyc-message">
                {message}
              </div>
            )}

            {/* Actions */}
            <div className="kyc-actions">
              <button
                type="button"
                className="kyc-secondary-btn"
                onClick={() => navigate("/onboarding")}
              >
                Back
              </button>

              <button
                type="submit"
                className="kyc-primary-btn"
              >
                Continue to Verification →
              </button>
            </div>

          </form>

          {/* Security note */}
          <div className="kyc-security">
            <span>🔒</span>
            <p>
              Your identity documents are securely processed and used only
              for verification purposes.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default KYC;