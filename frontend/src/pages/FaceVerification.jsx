import { useEffect, useRef, useState } from "react";

function FaceVerification() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [selfieImage, setSelfieImage] = useState(null);
  const [cameraStarted, setCameraStarted] = useState(false);
  const [error, setError] = useState("");
  const [faceResult, setFaceResult] = useState(null); 
  // --------------------------------------------------
  // Development/testing only:
  // Select an existing photo as a temporary
  // substitute for the live selfie.
  // --------------------------------------------------
  const handleTestPhoto = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setSelfieImage(file);
    setError("");
  };

  // --------------------------------------------------
  // Start live camera
  // --------------------------------------------------
  const startCamera = async () => {
    try {
      setError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraStarted(true);
    } catch (err) {
      console.error(err);

      setError(
        "Unable to access the camera. Please allow camera permission and try again."
      );
    }
  };

  // --------------------------------------------------
  // Capture live selfie
  // --------------------------------------------------
  const captureSelfie = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) {
      return;
    }

    if (!cameraStarted) {
      setError("Please start the camera first.");
      return;
    }

    if (!video.videoWidth || !video.videoHeight) {
      setError("Camera is not ready yet. Please wait and try again.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError("Could not capture the selfie.");
          return;
        }

        const file = new File(
          [blob],
          "captured-selfie.jpg",
          {
            type: "image/jpeg",
          }
        );

        setSelfieImage(file);
        setError("");
      },
      "image/jpeg",
      0.95
    );
  };

  // --------------------------------------------------
  // Stop camera
  // --------------------------------------------------
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => track.stop());

      streamRef.current = null;
    }

    setCameraStarted(false);
  };

  // --------------------------------------------------
  // Stop camera when leaving page
  // --------------------------------------------------
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, []);

  // --------------------------------------------------
  // Face Verification
  // --------------------------------------------------
  const handleVerify = async () => {
    if (!selfieImage) {
      setError("Please capture or select a selfie first.");
      return;
    }

    const kycDocumentId =
      sessionStorage.getItem("kyc_document_id");

    if (!kycDocumentId) {
      setError("KYC document information was not found.");
      return;
    }

    try {
      setError("");

      const formData = new FormData();

      formData.append(
        "kyc_document_id",
        kycDocumentId
      );

      formData.append(
        "selfie_image",
        selfieImage
      );

      const response = await fetch(
        "http://localhost:8000/api/face-verification/verify",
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
          data.detail || "Face verification failed."
        );
      }

      console.log(
        "Face verification result:",
        data
      );

      setFaceResult(data);
    } catch (error) {
      console.error(
        "Face verification error:",
        error
      );

      setError(
        error.message ||
          "Unable to complete face verification."
      );
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <h1 style={styles.title}>
          Face Verification
        </h1>

        <p style={styles.subtitle}>
          Capture a selfie for face verification.
        </p>

        <div style={styles.infoBox}>
          <strong>Verification process</strong>

          <p>
            Your previously submitted KYC ID image
            will be used automatically for face
            verification.
          </p>

          <p style={styles.testingNote}>
            Development testing: You can temporarily
            choose an existing photo instead of taking
            a live selfie.
          </p>
        </div>

        {/* ------------------------------------------------
            LIVE CAMERA
        ------------------------------------------------- */}

        <div style={styles.section}>

          <h2 style={styles.heading}>
            1. Take Selfie
          </h2>

          <div style={styles.cameraBox}>

            {cameraStarted ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={styles.video}
              />
            ) : (
              <div style={styles.cameraPlaceholder}>
                Camera not started
              </div>
            )}

          </div>

          <div style={styles.buttons}>

            {!cameraStarted ? (
              <button
                type="button"
                onClick={startCamera}
                style={styles.primaryButton}
              >
                Start Camera
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={captureSelfie}
                  style={styles.primaryButton}
                >
                  Capture Selfie
                </button>

                <button
                  type="button"
                  onClick={stopCamera}
                  style={styles.secondaryButton}
                >
                  Stop Camera
                </button>
              </>
            )}

          </div>
        </div>

        {/* ------------------------------------------------
            DEVELOPMENT TESTING PHOTO
        ------------------------------------------------- */}

        <div style={styles.testingSection}>

          <h2 style={styles.heading}>
            2. Choose Existing Photo
          </h2>

          <p style={styles.testingDescription}>
            Development & testing only. This temporarily
            substitutes for the live selfie.
          </p>

          <input
            type="file"
            accept="image/jpeg,image/png,image/jpg"
            onChange={handleTestPhoto}
          />

        </div>

        {/* Hidden canvas used for camera capture */}

        <canvas
          ref={canvasRef}
          style={{ display: "none" }}
        />

        {/* Selected/captured selfie */}

        {selfieImage && (
          <div style={styles.resultBox}>

            <p style={styles.success}>
              Selfie image ready for verification.
            </p>

            <p style={styles.fileName}>
              {selfieImage.name}
            </p>

            <button
              type="button"
              onClick={handleVerify}
              style={styles.verifyButton}
            >
              Verify Face
            </button>

          </div>
        )}
{faceResult && (
  <div style={styles.verificationResult}>

    <h3 style={styles.resultTitle}>
      Face Verification Result
    </h3>

    <p>
      <strong>Match Score:</strong>{" "}
      {faceResult.match_score}%
    </p>

    <p>
      <strong>Result:</strong>{" "}
      {faceResult.result}
    </p>

    <p>
      <strong>Status:</strong>{" "}
      {faceResult.success
        ? "Verification completed successfully"
        : "Verification failed"}
    </p>

    <p>
      {faceResult.reason}
    </p>

  </div>
)}
        {/* Error message */}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "40px 20px",
    background: "#f5f7fb",
  },

  card: {
    width: "100%",
    maxWidth: "700px",
    background: "#ffffff",
    borderRadius: "16px",
    padding: "32px",
    boxShadow: "0 8px 30px rgba(0, 0, 0, 0.08)",
  },

  title: {
    margin: 0,
    fontSize: "30px",
    fontWeight: "700",
  },

  subtitle: {
    marginTop: "8px",
    marginBottom: "25px",
    color: "#667085",
  },

  infoBox: {
    padding: "16px",
    marginBottom: "30px",
    borderRadius: "10px",
    background: "#f2f4f7",
    color: "#344054",
    lineHeight: "1.5",
  },

  testingNote: {
    marginBottom: 0,
    color: "#175cd3",
  },

  section: {
    marginBottom: "30px",
  },

  testingSection: {
    paddingTop: "20px",
    borderTop: "1px solid #eaecf0",
    marginBottom: "25px",
  },

  heading: {
    fontSize: "20px",
    marginBottom: "15px",
  },

  cameraBox: {
    width: "100%",
    maxWidth: "500px",
    aspectRatio: "4 / 3",
    background: "#111827",
    borderRadius: "12px",
    overflow: "hidden",
    marginBottom: "15px",
  },

  video: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  cameraPlaceholder: {
    width: "100%",
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "#ffffff",
  },

  buttons: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  primaryButton: {
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    background: "#175cd3",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
  },

  secondaryButton: {
    border: "1px solid #d0d5dd",
    borderRadius: "8px",
    padding: "12px 20px",
    background: "#ffffff",
    color: "#344054",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
  },

  testingDescription: {
    color: "#667085",
    marginBottom: "15px",
  },

  resultBox: {
    marginTop: "20px",
    padding: "15px",
    borderRadius: "10px",
    background: "#ecfdf3",
  },

  success: {
    color: "#067647",
    margin: 0,
    fontWeight: "600",
  },

  fileName: {
    color: "#475467",
    marginBottom: "12px",
    marginTop: "6px",
  },

  verifyButton: {
    border: "none",
    borderRadius: "8px",
    padding: "12px 20px",
    background: "#175cd3",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
  },
  verificationResult: {
  marginTop: "20px",
  padding: "20px",
  borderRadius: "10px",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  color: "#1e3a8a",
},

resultTitle: {
  marginTop: 0,
  marginBottom: "15px",
  fontSize: "20px",
  fontWeight: "700",
},

  error: {
    marginTop: "20px",
    padding: "12px",
    borderRadius: "8px",
    background: "#fef3f2",
    color: "#b42318",
  },
};

export default FaceVerification;