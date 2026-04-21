import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard } from './ui/pages/Dashboard.jsx';
import { Login } from './ui/pages/Login.jsx';
import { TimeEntries } from './ui/pages/TimeEntries.jsx';
import { Reports } from './ui/pages/Reports.jsx';
import { AdminTeam } from './ui/pages/admin/AdminTeam.jsx';
import { AdminEmployeeDetail } from './ui/pages/admin/AdminEmployeeDetail.jsx';
import { AdminReports } from './ui/pages/admin/AdminReports.jsx';
import { AdminGroups } from './ui/pages/admin/AdminGroups.jsx';
import { useAuth } from './core/hooks/useAuth.jsx';

function ProtectedRoute({ children }) {
  const { session } = useAuth();
  return session ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (session.user.role !== 'Admin') return <Navigate to="/" replace />;
  return children;
}

function App() {
  const { session } = useAuth();

  // We rely on route-level or component-level loading states
  // to avoid unmounting the entire Router during login.

  // If we are at root without router yet (e.g. initial load logic if you prefer to keep Login route clean)
  // We handle it in the routes.

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route */}
        <Route 
          path="/login" 
          element={session ? <Navigate to="/" replace /> : <Login />} 
        />
        
        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/time-entries" element={<ProtectedRoute><TimeEntries /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        
        {/* Admin Routes */}
        <Route path="/admin/team" element={<AdminRoute><AdminTeam /></AdminRoute>} />
        <Route path="/admin/team/:userId" element={<AdminRoute><AdminEmployeeDetail /></AdminRoute>} />
        <Route path="/admin/groups" element={<AdminRoute><AdminGroups /></AdminRoute>} />
        <Route path="/admin/reports" element={<AdminRoute><AdminReports /></AdminRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
