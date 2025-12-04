import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AuthForm from '../components/Auth/AuthForm';

const SignupPage = () => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <div className="pt-32 pb-20 px-4">
        <div className="max-w-md mx-auto">
          <AuthForm isLogin={false} />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SignupPage;