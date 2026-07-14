import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import SuperAdminDashboard from './pages/super-admin/Dashboard';
import Users from './pages/super-admin/Users';
import Departments from './pages/super-admin/Departments';
import Categories from './pages/super-admin/Categories';

import AllTickets from './pages/super-admin/AllTickets';
import AuditLogs from './pages/super-admin/AuditLogs';
import DeptAdminDashboard from './pages/dept-admin/Dashboard';
import DeptAdminTickets from './pages/dept-admin/Tickets';
import Employees from './pages/dept-admin/Employees';
import DeptCategories from './pages/dept-admin/DeptCategories';
import Selection from './pages/dept-admin/Selection';
import AssetManagement from './pages/dept-admin/AssetManagement';
import AssetDashboard from './pages/dept-admin/AssetDashboard';
import AssetCategories from './pages/dept-admin/AssetCategories';
import AssetAssignments from './pages/dept-admin/AssetAssignments';
import AssetHistory from './pages/dept-admin/AssetHistory';
import EmployeeDashboard from './pages/employee/Dashboard';
import CreateTicket from './pages/employee/CreateTicket';
import MyTickets from './pages/employee/MyTickets';
import AssignedTickets from './pages/employee/AssignedTickets';
import Profile from './pages/employee/Profile';
import './index.css';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles, onlyITAdmin, noLayout }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  if (onlyITAdmin && !(user.role === 'DEPARTMENT_ADMIN' && user.department?.name === 'IT Department')) {
    return <Navigate to="/" replace />;
  }

  if (noLayout) {
    return <ErrorBoundary>{children}</ErrorBoundary>;
  }

  return (
    <ErrorBoundary>
      <Layout>{children}</Layout>
    </ErrorBoundary>
  );
};

// Role-based redirect
const RoleBasedRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'SUPER_ADMIN':
      return <Navigate to="/super-admin/dashboard" replace />;
    case 'DEPARTMENT_ADMIN':
      // Check if user belongs to IT department
      if (user.department?.name && user.department.name.includes('IT')) {
        return <Navigate to="/dept-admin/selection" replace />;
      }
      return <Navigate to="/dept-admin/dashboard" replace />;
    case 'EMPLOYEE':
      return <Navigate to="/employee/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />

                {/* Protected Routes */}
                <Route path="/" element={<RoleBasedRedirect />} />

                {/* Super Admin Routes */}
                <Route
                  path="/super-admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <SuperAdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/super-admin/users"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <Users />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/super-admin/departments"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <Departments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/super-admin/categories"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <Categories />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/super-admin/tickets"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <AllTickets />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/super-admin/audit"
                  element={
                    <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                      <AuditLogs />
                    </ProtectedRoute>
                  }
                />

                {/* Department Admin Routes */}
                <Route
                  path="/dept-admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']}>
                      <DeptAdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/tickets"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']}>
                      <DeptAdminTickets />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/employees"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']}>
                      <Employees />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/categories"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']}>
                      <DeptCategories />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/selection"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']} noLayout>
                      <Selection />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/asset-dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']} onlyITAdmin={true}>
                      <AssetDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/assets"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']} onlyITAdmin={true}>
                      <AssetManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/asset-categories"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']} onlyITAdmin={true}>
                      <AssetCategories />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/asset-assignments"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']} onlyITAdmin={true}>
                      <AssetAssignments />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dept-admin/asset-history"
                  element={
                    <ProtectedRoute allowedRoles={['DEPARTMENT_ADMIN']} onlyITAdmin={true}>
                      <AssetHistory />
                    </ProtectedRoute>
                  }
                />

                {/* Employee Routes */}
                <Route
                  path="/employee/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <EmployeeDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/create-ticket"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <CreateTicket />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/my-tickets"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <MyTickets />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/assigned-tickets"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <AssignedTickets />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/employee/profile"
                  element={
                    <ProtectedRoute allowedRoles={['EMPLOYEE']}>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* 404 */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
