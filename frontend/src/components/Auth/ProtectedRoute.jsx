import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoginModal from './LoginModal';

const ProtectedRoute = ({ children, showModal = true }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [showLoginModal, setShowLoginModal] = useState(!isAuthenticated && showModal);

  // In ProtectedRoute.jsx
if (isAuthenticated) {
  return children; // Shows the page
}

// If not authenticated, shows login modal
return (
  <>
    <LoginModal isOpen={showLoginModal} />
    {/* Blurred background content */}
  </>
);

  if (!showModal) {
    // Redirect to login page
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Show modal instead of redirecting
  return (
    <>
      {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => {
            setShowLoginModal(false);
            // Optionally redirect to home
            window.history.back();
          }}
          redirectTo={location.pathname}
        />
      )}
      <div className="opacity-50 pointer-events-none">
        {children}
      </div>
    </>
  );
};

export default ProtectedRoute;