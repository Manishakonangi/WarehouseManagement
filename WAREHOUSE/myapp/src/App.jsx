import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Home from "./Home";
import Login from "./Login";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";

import AdminDashboard from "./Admin";
import AdminWarehouse from "./AdminWarehouse";

import AdminStaff from "./AdminStaff";
import AdminInbound from "./AdminInbound";
import AdminBinAllocation from "./AdminBinAllocation";
import AdminInventory from "./AdminInventory";
import AdminReports from "./AdminReports";
import AdminWorkerPerf from "./AdminWorkerPerf";

import Layout from "./Layout";

import SupervisorDashboard from "./Supervisor";
import SupervisorInbound from "./SupervisorInbound";
import SupervisorInventory from "./SupervisorInventory";
import SupervisorDispatches from "./SupervisorDispatches";
import SupervisorAudits from "./SupervisorAudits";

import Worker from "./Worker";
import WorkerOrders from "./WorkerOrders";
import WorkerAudit from "./WorkerAudit";
import WorkerSettings from "./WorkerSettings";

import ProtectedRoute from "./ProtectedRoute";

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);

    const handleSocket = (e) => {
      console.log("Live Notification:", e.detail);
    };

    window.addEventListener("socket-message", handleSocket);

    return () =>
      window.removeEventListener("socket-message", handleSocket);
  }, []);

  if (loading) return null;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="warehouse" element={<AdminWarehouse />} />
        <Route path="inbound" element={<AdminInbound />} />
        <Route path="bin" element={<AdminBinAllocation />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="staff" element={<AdminStaff />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="workers" element={<AdminWorkerPerf />} />
      </Route>

      <Route
        path="/supervisor"
        element={
          <ProtectedRoute role="supervisor">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SupervisorDashboard />} />
        <Route path="inbound" element={<SupervisorInbound />} />
        <Route path="inventory" element={<SupervisorInventory />} />
        <Route path="dispatches" element={<SupervisorDispatches />} />
        <Route path="audits" element={<SupervisorAudits />} />
      </Route>

      <Route
        path="/worker"
        element={
          <ProtectedRoute role="worker">
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Worker />} />
        <Route path="orders" element={<WorkerOrders />} />
        <Route path="audit" element={<WorkerAudit />} />
        <Route path="settings" element={<WorkerSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
