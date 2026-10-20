import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import ApplicationStepper from "../components/ApplicationStepper";
import ProfileCompletionBar from "../components/ProfileCompletionBar";
import BalanceTrendChart from "../components/BalanceTrendChart";
import { formatAED } from "../utils/format";
import { mockCustomer, mockKyc, mockApplication, mockOverview, mockActivity, mockBalanceTrend } from "../data/mockCustomer";

function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Welcome back, {firstName} 👋</h1>
          <p className="dashboard-subtitle">
            Customer ID: <span className="mono-tag">{mockCustomer.customerId}</span>
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="profile-completion-header">
          <div>
            <h2 className="panel-title">Profile completion</h2>
            <p className="panel-subtext">Complete your profile to continue</p>
          </div>
          <Link to="/profile" className="btn btn-outline btn-small">Complete Profile</Link>
        </div>
        <ProfileCompletionBar percentage={mockCustomer.profileCompletion} />
      </div>

      <div className="stat-grid">
        <StatCard label="Active Loan" value={mockOverview.activeLoans} />
        <StatCard label="Outstanding" value={formatAED(mockOverview.outstanding)} />
        <StatCard label="Next EMI" value={formatAED(mockOverview.nextEmi.amount)} sublabel={mockOverview.nextEmi.date} />
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <h2 className="panel-title">Current Application</h2>
          <p className="application-loan-type">{mockApplication.loanType}</p>
          <p className="application-amount mono-tag">Requested: {formatAED(mockApplication.requestedAmount)}</p>
          <ApplicationStepper stages={mockApplication.stages} currentStage={mockApplication.currentStage} />
          <p className="application-status">Status: <strong>{mockApplication.currentStage}</strong></p>
        </div>

        <div className="panel">
          <h2 className="panel-title">KYC Status</h2>
          <div className="kyc-summary-row">
            <span className="kyc-check">✓</span>
            <div>
              <p className="kyc-summary-label">Identity Verified</p>
              <p className="kyc-summary-doc">{mockKyc.documentType}</p>
            </div>
          </div>
          <Link to="/profile#kyc" className="btn btn-outline btn-small">View KYC</Link>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Outstanding Balance Trend</h2>
        <BalanceTrendChart data={mockBalanceTrend} />
      </div>

      <div className="panel">
        <h2 className="panel-title">Recent Activity</h2>
        <ul className="activity-list">
          {mockActivity.map((item) => (
            <li key={item.label} className="activity-item">
              <span className="activity-check">✓</span>
              <span>{item.label}</span>
              <span className="activity-date mono-tag">{item.date}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;