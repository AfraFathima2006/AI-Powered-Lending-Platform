import { useState } from "react";
import InfoField from "../components/InfoField";
import KycCorrectionModal from "../components/KycCorrectionModal";
import { formatAED } from "../utils/format";
import {
  mockCustomer,
  mockKyc,
  kycFieldOptions,
  mockCorrectionRequests,
} from "../data/mockCustomer";

const kycStatusMeta = {
  verified: { label: "✓ Verified", className: "status-verified" },
  review_required: { label: "⚠ Review Required", className: "status-review_required" },
  pending: { label: "Pending", className: "status-pending" },
  rejected: { label: "Rejected", className: "status-rejected" },
};


function Profile() {
  const [customer, setCustomer] = useState(mockCustomer);
  const [draft, setDraft] = useState(mockCustomer);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [correctionRequests, setCorrectionRequests] = useState(mockCorrectionRequests);
  const [submitMessage, setSubmitMessage] = useState("");

  const activeData = isEditing ? draft : customer;
  const pendingFields = new Set(
    correctionRequests.filter((r) => r.status === "pending").map((r) => r.field)
  );

  function startEditing() {
    setDraft(customer);
    setIsEditing(true);
  }

  function updateField(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function updateNested(section, field, value) {
    setDraft((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  }

  async function saveChanges(e) {
    e.preventDefault();
    setIsSaving(true);
    // TODO: replace with a real PATCH /api/customers/me call
    await new Promise((resolve) => setTimeout(resolve, 600));
    setCustomer(draft);
    setIsSaving(false);
    setIsEditing(false);
  }

  async function handleCorrectionSubmit(payload) {
    // TODO: replace with a real POST /api/kyc/correction-requests call
    await new Promise((resolve) => setTimeout(resolve, 600));
    // setIsModalOpen(false);
    // setCorrectionSent(true);
    // setTimeout(() => setCorrectionSent(false), 4000);
  
  const newRequest = {
      id: `corr-${Date.now()}`,
      field: payload.field,
      fieldLabel: payload.fieldLabel,
      extractedValue: payload.extractedValue,
      requestedValue: payload.requestedValue,
      reason: payload.reason,
      status: "pending",
      adminComment: null,
      submittedOn: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    };

    setCorrectionRequests((prev) => [newRequest, ...prev]);
    setIsModalOpen(false);
    setSubmitMessage("Your correction request has been submitted. Our team will review it shortly.");
    setTimeout(() => setSubmitMessage(""), 4000);
  }

  function handleReupload() {
    // TODO: open a document re-upload flow once that's built
    alert("Document re-upload isn't wired up yet — this will open the upload flow.");
  }
  
  
  
  

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1 className="dashboard-title">My Profile</h1>
        {!isEditing && (
          <button className="btn btn-outline btn-small" onClick={startEditing}>Edit</button>
        )}
      </div>

      <form onSubmit={saveChanges}>
        <section className="panel">
          <h2 className="panel-title">Personal Information</h2>
          <div className="info-grid">
            <InfoField label="Customer ID" value={customer.customerId} locked />
            <InfoField
              label="Full Name"
              value={mockKyc.extracted.name.verifiedValue}
              locked
            />
            <InfoField label="Email" value={activeData.email} editable={isEditing} onChange={(v) => updateField("email", v)} type="email" />
            <InfoField label="Mobile" value={activeData.mobileNumber} editable={isEditing} onChange={(v) => updateField("mobileNumber", v)} />
            <InfoField label="Date of Birth" value={mockKyc.extracted.dob.verifiedValue} locked />
            <InfoField label="Nationality" value={mockKyc.extracted.nationality.verifiedValue} locked />
            <InfoField label="Gender" value={activeData.gender} editable={isEditing} onChange={(v) => updateField("gender", v)} />
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Address Information</h2>
          <div className="info-grid">
            <InfoField label="Address" value={activeData.address.line1} editable={isEditing} onChange={(v) => updateNested("address", "line1", v)} />
            <InfoField label="City" value={activeData.address.city} editable={isEditing} onChange={(v) => updateNested("address", "city", v)} />
            <InfoField label="Emirate" value={activeData.address.emirate} editable={isEditing} onChange={(v) => updateNested("address", "emirate", v)} />
            <InfoField label="Country" value={activeData.address.country} editable={isEditing} onChange={(v) => updateNested("address", "country", v)} />
            <InfoField label="Postal Code" value={activeData.address.postalCode} editable={isEditing} onChange={(v) => updateNested("address", "postalCode", v)} />
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Employment Information</h2>
          <div className="info-grid">
            <InfoField label="Status" value={activeData.employment.status} editable={isEditing} onChange={(v) => updateNested("employment", "status", v)} />
            <InfoField label="Type" value={activeData.employment.type} editable={isEditing} onChange={(v) => updateNested("employment", "type", v)} />
            <InfoField label="Employer" value={activeData.employment.employer} editable={isEditing} onChange={(v) => updateNested("employment", "employer", v)} />
            <InfoField label="Job Title" value={activeData.employment.jobTitle} editable={isEditing} onChange={(v) => updateNested("employment", "jobTitle", v)} />
            <InfoField label="Experience" value={activeData.employment.experience} editable={isEditing} onChange={(v) => updateNested("employment", "experience", v)} />
            <InfoField
              label="Monthly Income"
              value={activeData.employment.monthlyIncome}
              type="number"
              editable={isEditing}
              onChange={(v) => updateNested("employment", "monthlyIncome", v)}
              format={formatAED}
            />
          </div>
        </section>

        <section className="panel">
          <h2 className="panel-title">Financial Information</h2>
          <div className="info-grid">
            <InfoField
              label="Monthly Income"
              value={activeData.financial.monthlyIncome}
              type="number"
              editable={isEditing}
              onChange={(v) => updateNested("financial", "monthlyIncome", v)}
              format={formatAED}
            />
            <InfoField
              label="Existing Loans"
              value={activeData.financial.existingLoans}
              type="number"
              editable={isEditing}
              onChange={(v) => updateNested("financial", "existingLoans", v)}
            />
            <InfoField
              label="Existing EMI"
              value={activeData.financial.existingEmi}
              type="number"
              editable={isEditing}
              onChange={(v) => updateNested("financial", "existingEmi", v)}
              format={formatAED}
            />
          </div>
        </section>

        {isEditing && (
          <div className="profile-save-bar">
            <button type="button" className="btn btn-outline" onClick={() => setIsEditing(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>
              {isSaving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        )}
      </form>

            <section className="panel" id="kyc">
        <div className="kyc-header">
          <h2 className="panel-title">KYC Verification</h2>
          <span className={`status-badge ${kycStatusMeta[mockKyc.status].className}`}>
            {kycStatusMeta[mockKyc.status].label}
          </span>
        </div>

        <div className="info-grid">
          <InfoField label="Document" value={mockKyc.documentType} locked />
          <InfoField label="Document Number" value={mockKyc.documentNumberMasked} locked />
          <InfoField label="Verified On" value={mockKyc.verifiedOn} locked />
        </div>

        <ul className="kyc-checklist">
          {mockKyc.steps.map((step) => (
            <li key={step.label} className={step.complete ? "is-complete" : ""}>
              <span className="kyc-check">{step.complete ? "✓" : "○"}</span>
              {step.label}
            </li>
          ))}
        </ul>

        <div className="kyc-extracted">
          <div className="kyc-extracted-header">
            <h3>Extracted Identity Details</h3>
            <p>This is what our system read from your uploaded document. If anything looks wrong, request a correction rather than editing it directly — corrections are reviewed before they become official.</p>
          </div>
          <div className="info-grid">
            <InfoField label="Name" value={mockKyc.extracted.name.verifiedValue} locked />
            <InfoField label="Date of Birth" value={mockKyc.extracted.dob.verifiedValue} locked />
            <InfoField label="Nationality" value={mockKyc.extracted.nationality.verifiedValue} locked />
            <InfoField label="ID Number" value={mockKyc.extracted.idNumber.verifiedValue} locked />
          </div>
          <button type="button" className="btn btn-outline btn-small" onClick={() => setIsModalOpen(true)}>
            Request Correction
          </button>
        </div>

        {submitMessage && (
          <p className="form-success" role="status">{submitMessage}</p>
        )}

        {correctionRequests.length > 0 && (
          <div className="kyc-correction-list">
            <h3 className="kyc-correction-list-title">KYC Correction Requests</h3>
            {correctionRequests.map((request) => (
              <CorrectionRequestCard key={request.id} request={request} onReupload={handleReupload} />
            ))}
          </div>
        )}
      </section>

      <KycCorrectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCorrectionSubmit}
        fieldOptions={kycFieldOptions}
        extractedValues={mockKyc.extracted}
        pendingFields={pendingFields}
      />
    </div>
  );
}

export default Profile;