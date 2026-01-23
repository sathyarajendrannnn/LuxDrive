import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoginModal from "../components/Auth/LoginModal";
import CarSummary from "../components/Booking/CarSummary";
import BookingForm from "../components/Booking/BookingForm";
import { sampleCar } from "../data/sampleCar";

const BookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [car, setCar] = useState(location.state?.car || sampleCar);
  const [loadingCar, setLoadingCar] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [totalDays, setTotalDays] = useState(1);

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
    }
  }, [isAuthenticated]);

  // If navigated without state, try to load via ?id=
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (!location.state?.car && id) {
      setLoadingCar(true);
      fetch(`${import.meta.env.VITE_API_BASE || 'http://localhost:5002'}/api/cars/${id}`)
        .then(res => res.json())
        .then(data => setCar(data))
        .catch(() => {})
        .finally(() => setLoadingCar(false));
    }
  }, [location.search, location.state]);

  // Calculate total price
  const calculateTotalPrice = () => {
    const basePrice = car.price * totalDays;
    const insurance = 49; // Premium insurance
    const concierge = 29; // Concierge service
    return basePrice + insurance + concierge;
  };

  const handleBookingSubmit = (details) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    setBookingDetails(details);
    setBookingComplete(true);
    
    // Store booking in localStorage
    const bookings = JSON.parse(localStorage.getItem('luxedrive_bookings') || '[]');
    bookings.push({
      ...details,
      id: Date.now(),
      bookingDate: new Date().toISOString(),
      status: 'confirmed'
    });
    localStorage.setItem('luxedrive_bookings', JSON.stringify(bookings));
  };

  const handleNewBooking = () => {
    setBookingComplete(false);
    setBookingDetails(null);
    navigate('/cars');
  };

  // If not authenticated, show login modal
  if (!isAuthenticated) {
    return (
      <>
        <Navbar />
        <LoginModal 
          isOpen={showLoginModal} 
          onClose={() => {
            setShowLoginModal(false);
            navigate('/cars');
          }}
          redirectTo="/booking"
        />
        <Footer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white scrollbar-hide">
      <Navbar />
      
      {/* Back button */}
      <div className="max-w-7xl mx-auto px-4 pt-24">
        <button
          onClick={() => navigate('/cars')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Cars
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 pb-20">
        <AnimatePresence mode="wait">
          {bookingComplete ? (
            <BookingConfirmation
              details={bookingDetails}
              car={car}
              onNewBooking={handleNewBooking}
            />
          ) : (
            <motion.div
              key="booking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              {/* Left column - Car Summary */}
              <div>
                <CarSummary 
                  car={car} 
                  totalPrice={calculateTotalPrice()}
                  totalDays={totalDays}
                />
              </div>

              {/* Right column - Booking Form */}
              <div>
                <BookingForm 
                  car={car} 
                  onBookingSubmit={handleBookingSubmit}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Additional info */}
        {!bookingComplete && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12 grid md:grid-cols-3 gap-6"
          >
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl mb-2">🛡️</div>
              <h4 className="text-lg font-semibold mb-2">Full Insurance</h4>
              <p className="text-gray-400 text-sm">Comprehensive coverage included with zero deductible</p>
            </div>
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl mb-2">⏱️</div>
              <h4 className="text-lg font-semibold mb-2">24/7 Support</h4>
              <p className="text-gray-400 text-sm">Round-the-clock customer service for any assistance</p>
            </div>
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
              <div className="text-2xl mb-2">🚗</div>
              <h4 className="text-lg font-semibold mb-2">Flexible Pickup</h4>
              <p className="text-gray-400 text-sm">Choose from multiple locations or request delivery</p>
            </div>
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
};

// Booking Confirmation Component
const BookingConfirmation = ({ details, car, onNewBooking }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className="max-w-2xl mx-auto text-center"
  >
    {/* Confirmation card */}
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/90 via-black/90 to-gray-900/90 border border-white/10 backdrop-blur-xl p-12 shadow-2xl">
      {/* Success icon */}
      <div className="relative inline-flex mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full blur-2xl opacity-70" />
        <div className="relative w-24 h-24 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full flex items-center justify-center">
          <CheckCircle className="w-12 h-12 text-black" />
        </div>
      </div>

      <h1 className="text-4xl font-bold text-white mb-4">
        Booking <span className="bg-gradient-to-r from-emerald-500 to-green-400 bg-clip-text text-transparent">Confirmed!</span>
      </h1>
      
      <p className="text-gray-400 text-lg mb-8">
        Your {car.name} has been successfully reserved. We've sent a confirmation to {details?.email}
      </p>

      {/* Booking summary */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-8 text-left">
        <h3 className="text-xl font-semibold mb-6 text-white">Booking Summary</h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm text-gray-400 mb-2">VEHICLE</h4>
            <p className="text-white font-medium">{car.brand} {car.name}</p>
          </div>
          
          <div>
            <h4 className="text-sm text-gray-400 mb-2">BOOKING ID</h4>
            <p className="text-white font-mono font-medium">LX-{Date.now().toString().slice(-8)}</p>
          </div>
          
          <div>
            <h4 className="text-sm text-gray-400 mb-2">PICKUP DATE</h4>
            <p className="text-white font-medium">{details?.pickupDate}</p>
          </div>
          
          <div>
            <h4 className="text-sm text-gray-400 mb-2">RETURN DATE</h4>
            <p className="text-white font-medium">{details?.dropoffDate}</p>
          </div>
          
          <div>
            <h4 className="text-sm text-gray-400 mb-2">TOTAL AMOUNT</h4>
            <p className="text-2xl font-bold bg-gradient-to-r from-emerald-500 to-green-400 bg-clip-text text-transparent">
              ${details?.totalPrice}
            </p>
          </div>
          
          <div>
            <h4 className="text-sm text-gray-400 mb-2">STATUS</h4>
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm">
              <CheckCircle className="w-4 h-4" />
              Confirmed
            </span>
          </div>
        </div>
      </div>

      {/* Next steps */}
      <div className="space-y-4 mb-10">
        <h3 className="text-lg font-semibold text-white">What's Next?</h3>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <div className="p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="text-sm text-gray-400">1. Check your email</div>
            <div className="text-white">Confirmation & documents</div>
          </div>
          <div className="p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="text-sm text-gray-400">2. Prepare documents</div>
            <div className="text-white">Driver's license & ID</div>
          </div>
          <div className="p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="text-sm text-gray-400">3. Pickup vehicle</div>
            <div className="text-white">At chosen location</div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={onNewBooking}
          className="px-8 py-3 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-semibold rounded-xl hover:from-amber-600 hover:to-yellow-500 transition-all"
        >
          Book Another Vehicle
        </button>
        <button
          onClick={() => window.print()}
          className="px-8 py-3 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all"
        >
          Print Receipt
        </button>
      </div>

      <p className="text-gray-500 text-sm mt-8">
        Our team will contact you within 24 hours to finalize details
      </p>
    </div>
  </motion.div>
);

export default BookingPage;