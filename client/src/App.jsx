
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";

import {
  AuthProvider,
  useAuth
} from "./context/AuthContext.jsx";

import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import Sidebar from "./components/common/Sidebar.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Conversations from "./pages/Conversations.jsx";
import Memories from "./pages/Memories.jsx";
import Graphs from "./pages/Graphs.jsx";
import Export from "./pages/Export.jsx";

// Public routes: Login and Register
function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading MemoryVault...</div>;
  }

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : children;
}

// Shared layout for authenticated pages
function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/conversations" element={<Conversations />} />
          <Route path="/memories" element={<Memories />} />
          <Route path="/graphs" element={<Graphs />} />
          <Route path="/export" element={<Export />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
