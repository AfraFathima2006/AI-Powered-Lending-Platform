
import { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export default function MobileSelfie() {
  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(
    window.location.hash.replace(/^#/, "")
  );

  const token = params.get("token") || hashParams.get("token");

  const [selfie, setSelfie] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleSelfieChange(event) {
    const file = event.target.files?.[0];

    setSelfie(null);
    setPreview("");
    setResult(null);
    setMessage("");

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setMessage("Please choose a JPEG or PNG image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Your selfie must be no larger than 10 MB.");
      event.target.value = "";
      return;
    }

    setSelfie(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setResult(null);

    if (!token) {
      setMessage(
        "The verification token is missing. Please open the complete link from your email."
      );
      return;
    }

    if (!selfie) {
      setMessage("Please take or select a selfie first.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("token", token);
      formData.append("selfie_image", selfie);

      const response = await fetch(
        `${API_BASE_URL}/face-verification/verify-by-link`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || "Verification failed. Please try again."
        );
      }

      setResult(data);
      setMessage("Your selfie has been submitted for verification.");
      setSelfie(null);
      setPreview("");
    } catch (error) {
      setMessage(
        error.message ||
          "Could not contact the verification service. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        maxWidth: 480,
        margin: "32px auto",
        padding: 24,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2>Selfie Verification</h2>

      <p>
        Take a clear selfie in good lighting. We will compare it with the
        identity document you already submitted during KYC.
      </p>

      {!token && (
        <p role="alert">
          The verification token is missing. Please open the complete link
          from your email.
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="selfie-image">
          <strong>Take or select your selfie</strong>
        </label>

        <input
          id="selfie-image"
          type="file"
          accept="image/jpeg,image/png"
          capture="user"
          onChange={handleSelfieChange}
          disabled={loading || !token}
          style={{ display: "block", margin: "16px 0" }}
        />

        {preview && (
          <img
            src={preview}
            alt="Selfie preview"
            style={{
              display: "block",
              width: "100%",
              maxHeight: 320,
              objectFit: "contain",
              marginBottom: 16,
            }}
          />
        )}

        <button
          type="submit"
          disabled={loading || !token || !selfie}
          style={{
            padding: "12px 18px",
            background: "#175cd3",
            color: "#fff",
            border: "none",
            borderRadius: 6,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "Verifying..." : "Submit Selfie"}
        </button>
      </form>

      {message && (
        <p role="status" style={{ marginTop: 18 }}>
          {message}
        </p>
      )}

      {result && (
        <div style={{ marginTop: 16 }}>
          <h3>Verification Result</h3>
          <p>
            <strong>Status:</strong> {result.result}
          </p>
          <p>
            <strong>Match score:</strong> {result.match_score}
          </p>
          <p>{result.reason}</p>
        </div>
      )}
    </div>
  );
}
