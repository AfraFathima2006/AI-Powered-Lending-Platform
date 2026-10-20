import { useState, useEffect } from "react";

function KycCorrectionModal({ isOpen, onClose, onSubmit, fieldOptions, extractedValues, pendingFields }) {
  const firstAvailable = fieldOptions.find((opt) => !pendingFields.has(opt.value)) ?? fieldOptions[0];

  const [field, setField] = useState(firstAvailable?.value ?? "");
  const [correctValue, setCorrectValue] = useState("");
  const [reason, setReason] = useState("");
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset the form each time the modal is opened
  useEffect(() => {
    if (isOpen) {
      setField(firstAvailable?.value ?? "");
      setCorrectValue("");
      setReason("");
      setFile(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const extractedValue = extractedValues[field]?.verifiedValue ?? "";

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    const selectedOption = fieldOptions.find((opt) => opt.value === field);
    await onSubmit({
      field,
      fieldLabel: selectedOption?.label ?? field,
      extractedValue,
      requestedValue: correctValue,
      reason,
      file, // TODO: upload this to the backend as multipart/form-data alongside the request
    });
    setIsSubmitting(false);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="correction-title">
        <div className="modal-header">
          <h3 id="correction-title" className="modal-title">Request KYC Correction</h3>
          <button type="button" className="modal-close" aria-label="Close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="field">Field to correct</label>
            <select id="field" value={field} onChange={(e) => setField(e.target.value)}>
              {fieldOptions.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={pendingFields.has(opt.value)}>
                  {opt.label}{pendingFields.has(opt.value) ? " (already pending review)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Extracted value</label>
            <p className="modal-readonly-value">{extractedValue}</p>
          </div>

          <div className="form-group">
            <label htmlFor="correctValue">Correct value</label>
            <input
              id="correctValue"
              type="text"
              value={correctValue}
              onChange={(e) => setCorrectValue(e.target.value)}
              placeholder="Enter the correct value"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reason">Reason</label>
            <textarea
              id="reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. My Emirates ID shows a different name."
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="supportingDoc">Supporting document (optional)</label>
            <input
              id="supportingDoc"
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="modal-file-input"
            />
            {file && <p className="modal-file-name">{file.name}</p>}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting || pendingFields.has(field)}>
              {isSubmitting ? "Submitting…" : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default KycCorrectionModal;