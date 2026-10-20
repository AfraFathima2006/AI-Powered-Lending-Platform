import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import LoanServices from "./components/LoanServices";
import Cta from "./components/Cta";
import Footer from "./components/Footer";
import Signup from "./pages/signup";
import Login from "./pages/login";
import RequireAuth from "./components/RequireAuth";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ComingSoon from "./pages/ComingSoon";
import Enquiry from "./pages/enquiry";
import Onboarding from "./pages/onboarding";
import LoanApplication from "./pages/loan_application";
import KYC from "./pages/kyc";
import { useAuth } from "./context/AuthContext";
import KYCVerification from "./pages/kyc_verification";
import FaceVerification from "./pages/FaceVerification";

import MobileSelfie from "./pages/MobileSelfie";


function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <LoanServices />
      <Cta />
    </>
  );
}
function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}


function App() {
  return (
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/loan-application"
            element={
              <ProtectedRoute>
                <LoanApplication />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enquiry"
            element={
              <ProtectedRoute>
                <Enquiry />
              </ProtectedRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/kyc"
            element={
              <ProtectedRoute>
                <KYC />
              </ProtectedRoute>
            }
          />

          <Route
            path="/kyc-verification"
            element={
            <ProtectedRoute>
                <KYCVerification />
              </ProtectedRoute>
          }
          />
          <Route
  path="/face-verification"
  element={<FaceVerification />}
/>

          <Route path="/mobile-selfie" element={<MobileSelfie />} />

          <Route element={<RequireAuth />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/loans" element={<ComingSoon title="Loans" />} />
              <Route path="/payments" element={<ComingSoon title="Payments" />} />
            </Route>
          </Route>
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;