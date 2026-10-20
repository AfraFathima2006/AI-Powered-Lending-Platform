import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const KYCVerification = () => {
  const navigate = useNavigate();

  const [kycDocument, setKycDocument] = useState(null);
  const [ocrResult, setOcrResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("READY");
  const [message, setMessage] = useState("");

  const documentId = sessionStorage.getItem("kyc_document_id");

  useEffect(() => {
    const loadKYC = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        setLoading(true);
        setMessage("");

        const token = localStorage.getItem("access_token");

        const documentId = sessionStorage.getItem(
          "kyc_document_id"
        );

        const response = await fetch(
          "http://localhost:8000/api/kyc/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Unable to load KYC information"
          );
        }

        if (!data || data.length === 0) {
          setMessage("No KYC document was found.");
          return;
        }

        let document = data[0];

        if (documentId) {
          const matchingDocument = data.find(
            (item) => String(item.id) === String(documentId)
          );

          if (matchingDocument) {
            document = matchingDocument;
          }
        }

        setKycDocument(document);

        if (document.status === "verified") {
          setVerified(true);
        }
      } catch (error) {
        console.error("KYC loading error:", error);

        setMessage(
          error.message || "Unable to load your verification."
        );
      } finally {
        setLoading(false);
      }
    };

    loadKYC();
  }, [navigate, documentId]);

  const handleVerification = async () => {
    if (!kycDocument) {
      setMessage("No KYC document found.");
      return;
    }

    setVerifying(true);
    setVerificationStatus("VERIFYING");
    setMessage("");

    try {
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        `http://localhost:8000/api/kyc/documents/${kycDocument.id}/verify`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Verification could not be completed."
        );
      }

      console.log("KYC verification response:", data);

      // Set the actual status returned by backend
      setVerificationStatus(data.status);

      setMessage(data.message);

    } catch (error) {
      console.error("KYC verification error:", error);

      setVerificationStatus("REJECTED");

      setMessage(
        error.message ||
        "Verification could not be completed."
      );

    } finally {
      setVerifying(false);
    }
  };

  const handleContinue = () => {
    navigate("/loan-application");
  };

  if (loading) {
    return (
      <div className="onboarding-page">
        <div className="onboarding-success-card">
          <p>Loading your verification...</p>
        </div>
      </div>
    );
  }

  if (!kycDocument) {
    return (
      <div className="onboarding-page">
        <div className="onboarding-success-card">
          <div className="onboarding-success-icon">!</div>

          <p className="onboarding-eyebrow">
            KYC VERIFICATION
          </p>

          <h1>Document not found.</h1>

          <p>
            We could not find your KYC document. Please return
            to the KYC step and upload your document again.
          </p>

          {message && (
            <p className="onboarding-message">
              {message}
            </p>
          )}

          <button
            type="button"
            className="onboarding-primary-btn"
            onClick={() => navigate("/kyc")}
          >
            Return To KYC
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="kyc-page">
      <div className="kyc-overlay">
        <div className="kyc-modal">

          {/* Header */}
          <div className="kyc-modal-header">
            <div>
              <span className="kyc-eyebrow">
                DIGITAL KYC
              </span>

              <h1>
                Verify your identity
              </h1>

              <p>
                Review your submitted document and complete
                the verification step.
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

            <div className="kyc-progress-item completed">
              <span>✓</span>
              <p>Select Document</p>
            </div>

            <div className="kyc-progress-line active" />

            <div className="kyc-progress-item completed">
              <span>✓</span>
              <p>Upload</p>
            </div>

            <div className="kyc-progress-line active" />

            <div className="kyc-progress-item active">
              <span>3</span>
              <p>Verification</p>
            </div>

          </div>

          {/* Verification */}
          <section className="kyc-section">

            <div className="kyc-section-title">

              <div className="kyc-number">
                03
              </div>

              <div>
                <h2>
                  Document Verification
                </h2>

                <p>
                  Your identity document has been received
                  successfully.
                </p>
              </div>

            </div>

            {/* Document card */}
            <div
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: "12px",
                padding: "20px",
                marginTop: "20px",
                background: "#fafcff",
              }}
            >

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "20px",
                }}
              >

                <div>

                  <p
                    style={{
                      margin: 0,
                      fontSize: "12px",
                      color: "#64748b",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Document Type
                  </p>

                  <h3
                    style={{
                      margin: "6px 0",
                    }}
                  >
                    {kycDocument.document_type}
                  </h3>

                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                    }}
                  >
                    {kycDocument.original_filename}
                  </p>

                </div>

                <div
                  style={{
                    padding: "8px 12px",
                    borderRadius: "20px",
                    background:
                      verificationStatus === "VERIFIED"
                        ? "#dcfce7"
                        : verificationStatus === "REVIEW_REQUIRED"
                          ? "#fef3c7"
                          : "#dbeafe",

                    color:
                      verificationStatus === "VERIFIED"
                        ? "#166534"
                        : verificationStatus === "REVIEW_REQUIRED"
                          ? "#92400e"
                          : "#1d4ed8",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  {verificationStatus === "VERIFIED"
                    ? "Verified"
                    : verificationStatus === "VERIFYING"
                      ? "Verifying..."
                      : verificationStatus === "REVIEW_REQUIRED"
                        ? "Review Required"
                        : verificationStatus === "REJECTED"
                          ? "Rejected"
                          : "Ready for verification"}
                </div>

              </div>

            </div>

            {/* Verification Status */}

            <div className="kyc-verification-status">

              {verificationStatus === "READY" && (
                <div className="kyc-status-content">
                  <span className="kyc-status-icon">○</span>

                  <div>
                    <h3>Ready for verification</h3>

                    <p>
                      Your document has been processed and is ready
                      for verification.
                    </p>
                  </div>
                </div>
              )}


              {verificationStatus === "VERIFYING" && (
                <div className="kyc-status-content">
                  <span className="kyc-status-icon">◌</span>

                  <div>
                    <h3>Verifying your identity...</h3>

                    <p>
                      Please wait while we verify the information
                      extracted from your document.
                    </p>
                  </div>
                </div>
              )}


              {verificationStatus === "VERIFIED" && (
                <div className="kyc-status-content success">
                  <span className="kyc-status-icon">✓</span>

                  <div>
                    <h3>Identity verified successfully</h3>

                    <p>
                      Your identity document has been successfully
                      verified.
                    </p>
                  </div>
                </div>
              )}


              {verificationStatus === "REVIEW_REQUIRED" && (
                <div className="kyc-status-content warning">
                  <span className="kyc-status-icon">!</span>

                  <div>
                    <h3>Verification requires review</h3>

                    <p>
                      Some information requires additional review.
                      Your document has been submitted for further
                      verification.
                    </p>
                  </div>
                </div>
              )}


              {verificationStatus === "REJECTED" && (
                <div className="kyc-status-content error">
                  <span className="kyc-status-icon">×</span>

                  <div>
                    <h3>Verification failed</h3>

                    <p>
                      We could not verify your identity using the
                      information provided.
                    </p>
                  </div>
                </div>
              )}

            </div>

          </section>

          {/* Extracted Information */}

          <section className="kyc-section">

            <div className="kyc-section-title">

              <div className="kyc-number">04</div>

              <div>
                <h2>Extracted Information</h2>

                <p>
                  Information extracted from your identity document using OCR.
                </p>
              </div>

            </div>


            <div className="kyc-extracted-grid">

              {/* Full Name */}
              <div className="kyc-extracted-field">

                <label>FULL NAME</label>

                <p>
                  {kycDocument.ocr_name || "Not detected"}
                </p>

                <span className="kyc-confidence">
                  Confidence:{" "}
                  {kycDocument.ocr_name_confidence != null
                    ? `${Math.round(kycDocument.ocr_name_confidence)}%`
                    : "N/A"}
                </span>

              </div>


              {/* ID Number */}
              <div className="kyc-extracted-field">

                <label>ID NUMBER</label>

                <p>
                  {kycDocument.ocr_id_number || "Not detected"}
                </p>

                <span className="kyc-confidence">
                  Confidence:{" "}
                  {kycDocument.ocr_id_confidence != null
                    ? `${Math.round(kycDocument.ocr_id_confidence)}%`
                    : "N/A"}
                </span>

              </div>


              {/* Date of Birth */}
              <div className="kyc-extracted-field">

                <label>DATE OF BIRTH</label>

                <p>
                  {kycDocument.ocr_date_of_birth || "Not detected"}
                </p>

                <span className="kyc-confidence">
                  Confidence:{" "}
                  {kycDocument.ocr_dob_confidence != null
                    ? `${Math.round(kycDocument.ocr_dob_confidence)}%`
                    : "N/A"}
                </span>

              </div>


              {/* Nationality */}
              <div className="kyc-extracted-field">

                <label>NATIONALITY</label>

                <p>
                  {kycDocument.ocr_nationality || "Not detected"}
                </p>

                <span className="kyc-confidence">
                  Confidence:{" "}
                  {kycDocument.ocr_nationality_confidence != null
                    ? `${Math.round(kycDocument.ocr_nationality_confidence)}%`
                    : "N/A"}
                </span>

              </div>

            </div>

          </section>

          {/* Checks */}
          <section className="kyc-info-box">

            <div className="kyc-info-icon">
              {verificationStatus === "VERIFIED" ? "✓" : "!"}
            </div>

            <div>

              <h3>
                {verificationStatus === "VERIFIED"
                  ? "Verification complete"
                  : "Verification checks"}
              </h3>

              <p>
                {verificationStatus === "VERIFIED"
                  ? "Your KYC document has completed the current verification stage."
                  : "The document has been securely received and is ready for the verification process."}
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
              onClick={() => navigate("/kyc")}
              disabled={verifying}
            >
              Back
            </button>

            {verificationStatus !== "VERIFIED" ? (
              <button
                type="button"
                className="kyc-primary-btn"
                onClick={handleVerification}
                disabled={verifying}
              >
                {verifying
                  ? "Verifying..."
                  : "Start Verification →"}
              </button>
            ) : (
              <button
                type="button"
                className="kyc-primary-btn"
                onClick={handleContinue}
              >
                Continue to Loan Application →
              </button>
            )}

          </div>

          {/* Security */}
          <div className="kyc-security">

            <span>🔒</span>

            <p>
              Your identity information is securely processed
              and used only for verification purposes.
            </p>

          </div>

        </div>
      </div>
    </div>
  );
};

export default KYCVerification;