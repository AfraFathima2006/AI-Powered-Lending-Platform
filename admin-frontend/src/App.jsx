import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Customers from "./pages/Customers";
import LeadDetails from "./pages/LeadDetails";
import CustomerDetails from "./pages/CustomerDetails";

import AdminLayout from "./layouts/AdminLayout";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Admin application */}
        <Route element={<AdminLayout />}>
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />
<Route
  path="/leads/:leadId"
  element={<LeadDetails />}
/>
          <Route
            path="/leads"
            element={<Leads />}
          />

          <Route
            path="/customers"
            element={<Customers />}
          />
          <Route path="/customers/:customerId" element={<CustomerDetails />} />
        </Route>

        {/* Default */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;