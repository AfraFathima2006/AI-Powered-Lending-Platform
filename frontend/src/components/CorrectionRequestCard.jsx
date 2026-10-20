const statusMeta = {
  pending: { label: "🟡 Pending Review", className: "status-pending" },
  approved: { label: "🟢 Approved", className: "status-approved" },
  rejected: { label: "🔴 Rejected", className: "status-rejected" },
};

function CorrectionRequestCard({ request, onReupload }) {
  const meta = statusMeta[request.status];

  return (
    <div className="correction-card">
      <div className="correction-card-header">
        <span className="correction-card-field">{request.fieldLabel}</span>
        <span className={`status-badge ${meta.className}`}>{meta.label}</span>
      </div>

      <div className="correction-card-values">
        <div>
          <p className="correction-card-value-label">Current</p>
          <p>{request.extractedValue}</p>
        </div>
        <span className="correction-card-arrow" aria-hidden="true">→</span>
        <div>
          <p className="correction-card-value-label">Requested</p>
          <p>{request.requestedValue}</p>
        </div>
      </div>

      <p className="correction-card-date mono-tag">Submitted: {request.submittedOn}</p>

      {request.status === "rejected" && (
        <div className="correction-card-admin-comment">
          <p className="correction-card-admin-comment-label">Admin comment</p>
          <p>{request.adminComment}</p>
          <button type="button" className="btn btn-outline btn-small" onClick={() => onReupload(request)}>
            Upload New Document
          </button>
        </div>
      )}
    </div>
  );
}

export default CorrectionRequestCard;