import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { Navigation } from './components/Navigation';
import { Login } from './pages/Login';
import { Menu } from './pages/user/Menu';
import { Cart } from './pages/user/Cart';
import { Payment } from './pages/user/Payment';
import { Orders } from './pages/user/Orders';
import { Dashboard } from './pages/admin/Dashboard';
import { ManageMenu } from './pages/admin/ManageMenu';
import { Profile } from './pages/Profile';
import { ThemeProvider } from './contexts/ThemeContext';
import { TimeEffects } from './components/TimeEffects';
import { useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children, role }: { children: React.ReactNode, role?: 'admin' | 'user' }) => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/menu'} replace />;
  }
  
  return <>{children}</>;
};

const AppContent = () => {
  const { user } = useAuth();
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';
  
  return (
    <div className="app-container">
      {!isLoginPage && <TimeEffects />}
      {user && <Navigation />}
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* User Routes */}
        <Route path="/menu" element={<ProtectedRoute role="user"><Menu /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute role="user"><Cart /></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute role="user"><Payment /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute role="user"><Orders /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/menu" element={<ProtectedRoute role="admin"><ManageMenu /></ProtectedRoute>} />
        
        {/* Default Route */}
        <Route path="*" element={<Navigate to={user ? (user.role === 'admin' ? '/admin/dashboard' : '/menu') : '/login'} replace />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeContextWrapper>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </ThemeContextWrapper>
      </AuthProvider>
    </Router>
  );
}

const ThemeContextWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeProvider>
      {children}
    </ThemeProvider>
  );
};

export default App;
