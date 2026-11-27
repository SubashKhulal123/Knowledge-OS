

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';  // ADD THIS
import Navbar from './components/Layout/Navbar';
import FloatingActionButton from './components/UI/FloatingActionButton';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ItemsList from './pages/ItemsList';
import ItemDetail from './pages/ItemDetail';
import ItemForm from './components/Items/ItemForm';
import AISearch from './pages/AISearch';
import Analytics from './pages/Analytics';
import Favorites from './pages/Favorites';
import Archived from './pages/Archived';
import Settings from './pages/Settings'; 
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import Trash from './pages/Trash';
import Profile from './pages/Profile';


// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function AppContent() {
  useKeyboardShortcuts();
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1A1926',
            color: '#fff',
            border: '1px solid rgba(108, 99, 255, 0.2)',
          },
          success: {
            iconTheme: {
              primary: '#00D26A',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#FF6584',
              secondary: '#fff',
            },
          },
        }}
      />
      {isAuthenticated && <Navbar />}
      {isAuthenticated && <FloatingActionButton />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/items" element={
          <ProtectedRoute>
            <ItemsList />
          </ProtectedRoute>
        } />
        
        <Route path="/items/new" element={
          <ProtectedRoute>
            <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto">
                <ItemForm />
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="/items/:id" element={
          <ProtectedRoute>
            <ItemDetail />
          </ProtectedRoute>
        } />
        
        <Route path="/items/:id/edit" element={
          <ProtectedRoute>
            <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto">
                <ItemForm />
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="/search" element={
          <ProtectedRoute>
            <AISearch />
          </ProtectedRoute>
        } />
        
        <Route path="/analytics" element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        } />
        
        <Route path="/favorites" element={
          <ProtectedRoute>
            <Favorites />
          </ProtectedRoute>
        } />
        
        <Route path="/archived" element={
          <ProtectedRoute>
            <Archived />
          </ProtectedRoute>
        } />
        
        <Route path="/settings" element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        } />
<Route path="/trash" element={
    <ProtectedRoute>
        <Trash />
    </ProtectedRoute>
} />

<Route path="/profile" element={
    <ProtectedRoute>
        <Profile />
    </ProtectedRoute>
} />

      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>  {/* ADD THIS */}
        <AppContent />
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;