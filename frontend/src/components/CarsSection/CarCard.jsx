import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoginModal from "../Auth/LoginModal";

const CarCard = ({ car, onViewDetails }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleBookClick = (e) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      // Shows login modal instead of navigating
      setShowLoginModal(true);
      return;
    }
    
    // Navigate to booking page with car data
    navigate('/booking', { state: { car } });
  };

  const handleCardClick = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    
    onViewDetails(car);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        whileHover={{ y: -8 }}
        className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-white/10 hover:border-white/30 transition-all duration-500 shadow-xl hover:shadow-2xl hover:shadow-white/10 cursor-pointer"
        onClick={handleCardClick}
      >
        {/* Premium badge */}
        <div className="absolute top-4 left-4 z-10">
          <span className="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-amber-500 to-yellow-400 text-black rounded-full">
            PREMIUM
          </span>
        </div>

        {/* Car image */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={car.image}
            alt={car.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        </div>

        {/* Card content */}
        <div className="p-6">
          {/* Brand and name */}
          <div className="mb-3">
            <span className="text-sm font-medium text-gray-400">{car.brand}</span>
            <h3 className="text-xl font-bold text-white mt-1">{car.name}</h3>
          </div>

          {/* Description */}
          <p className="text-gray-400 text-sm mb-4 line-clamp-2">
            {car.description}
          </p>

          {/* Features */}
          <div className="flex flex-wrap gap-2 mb-6">
            <span className="px-2 py-1 text-xs bg-white/5 rounded-full text-gray-300">
              {car.seating} Seats
            </span>
            <span className="px-2 py-1 text-xs bg-white/5 rounded-full text-gray-300">
              {car.transmission}
            </span>
            <span className="px-2 py-1 text-xs bg-white/5 rounded-full text-gray-300">
              {car.fuelType}
            </span>
          </div>

          {/* Price and button */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-gray-400">From</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  ${car.price}
                </span>
                <span className="text-gray-400">/day</span>
              </div>
            </div>

            <button
              onClick={handleBookClick}
              className="px-4 py-2 bg-gradient-to-r from-white to-gray-200 text-black font-semibold rounded-lg hover:from-gray-100 hover:to-white transition-all duration-300 transform hover:scale-105 active:scale-95"
            >
              {isAuthenticated ? "Book Now" : "Login to Book"}
            </button>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-4">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${i < Math.floor(car.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
                viewBox="0 0 24 24"
              >
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            ))}
            <span className="text-sm text-gray-400 ml-2">{car.rating}</span>
          </div>
        </div>

        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      </motion.div>

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        redirectTo="/booking"
        message="Please login to book this luxury vehicle"
      />
    </>
  );
};

export default CarCard;