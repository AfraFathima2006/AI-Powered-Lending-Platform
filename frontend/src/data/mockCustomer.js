export const mockCustomer = {
  customerId: "CUST-000123",
  name: "Ahmed Khan",
  email: "ahmed@email.com",
  mobileNumber: "+971 50 123 4567",
  dob: "15 May 1995",
  nationality: "Indian",
  gender: "Male",
  profileCompletion: 85,
  address: {
    line1: "Apartment 302, Al Nahda",
    city: "Dubai",
    emirate: "Dubai",
    country: "UAE",
    postalCode: "00000",
  },
  employment: {
    status: "Employed",
    type: "Full-time",
    employer: "ABC Technologies",
    jobTitle: "Software Engineer",
    experience: "4 years",
    monthlyIncome: 15000,
  },
  financial: {
    monthlyIncome: 15000,
    existingLoans: 1,
    existingEmi: 2000,
  },
};

// KYC status can be: "verified" | "review_required" | "pending" | "rejected"
// "review_required" means OCR extracted something the customer may want to dispute
export const mockKyc = {
  status: "review_required",
  documentType: "Emirates ID",
  documentNumberMasked: "784-1995-XXXXXXX-X",
  verifiedOn: "21 Aug 2026",
  steps: [
    { label: "Identity document uploaded", complete: true },
    { label: "OCR completed", complete: true },
    { label: "Identity verified", complete: false },
  ],
  // Each field keeps what OCR originally read AND the currently-verified value.
  // They start identical; verifiedValue only changes once an admin approves a correction.
  extracted: {
    name: { ocrValue: "Ahmed Mohammed Kahn", verifiedValue: "Ahmed Mohammed Kahn" },
    dob: { ocrValue: "15/05/1995", verifiedValue: "15/05/1995" },
    nationality: { ocrValue: "Indian", verifiedValue: "Indian" },
    idNumber: { ocrValue: "784-1995-XXXXXXX-X", verifiedValue: "784-1995-XXXXXXX-X" },
  },
};

export const kycFieldOptions = [
  { value: "name", label: "Full Name" },
  { value: "dob", label: "Date of Birth" },
  { value: "nationality", label: "Nationality" },
  { value: "idNumber", label: "ID Number" },
];

// status: "pending" | "approved" | "rejected"
export const mockCorrectionRequests = [
  {
    id: "corr-1",
    field: "name",
    fieldLabel: "Full Name",
    extractedValue: "Ahmed Mohammed Kahn",
    requestedValue: "Ahmed Mohammed Khan",
    reason: "My Emirates ID shows a different name.",
    status: "pending",
    adminComment: null,
    submittedOn: "21 Aug 2026",
  },
];

export const mockApplication = {
  loanType: "Personal Loan",
  requestedAmount: 100000,
  currentStage: "Credit Assessment",
  stages: ["Enquiry", "Application", "KYC", "Credit Assessment", "Approval", "Disbursement"],
};

export const mockOverview = {
  activeLoans: 1,
  outstanding: 85000,
  nextEmi: { amount: 3250, date: "15 Sep" },
};

export const mockActivity = [
  { label: "KYC document verified", date: "21 Aug 2026" },
  { label: "Loan application submitted", date: "20 Aug 2026" },
  { label: "Profile updated", date: "19 Aug 2026" },
];

export const mockBalanceTrend = [
  { month: "Mar", balance: 100000 },
  { month: "Apr", balance: 96500 },
  { month: "May", balance: 93000 },
  { month: "Jun", balance: 89500 },
  { month: "Jul", balance: 87200 },
  { month: "Aug", balance: 85000 },
];