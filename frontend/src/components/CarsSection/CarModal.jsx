import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const CarModal = ({ car, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25 }}
          className="relative w-full max-w-4xl bg-gradient-to-br from-gray-900 to-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition-all"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          <div className="grid md:grid-cols-2">
            {/* Left side - Image */}
            <div className="relative h-64 md:h-full min-h-[400px]">
              <img
                src={car.image}
                alt={car.name}
                className="w-full h-full object-cover"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4">
                <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-bold rounded-full">
                  {car.category}
                </span>
              </div>
            </div>

            {/* Right side - Details */}
            <div className="p-8 md:p-10">
              <div className="mb-6">
                <span className="text-sm font-medium text-gray-400">{car.brand}</span>
                <h2 className="text-3xl font-bold text-white mt-1">{car.name}</h2>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`w-5 h-5 ${i < Math.floor(car.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                    ))}
                    <span className="text-gray-400 ml-2">{car.rating}/5</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-300 mb-8 leading-relaxed">
                {car.description}
              </p>

              {/* Specifications */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-400">Year</span>
                    <p className="text-white font-medium">{car.year}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-400">Seating</span>
                    <p className="text-white font-medium">{car.seating} Persons</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-400">Horsepower</span>
                    <p className="text-white font-medium">{car.horsepower}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-400">Fuel Type</span>
                    <p className="text-white font-medium">{car.fuelType}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-400">Transmission</span>
                    <p className="text-white font-medium">{car.transmission}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-400">Mileage</span>
                    <p className="text-white font-medium">{car.mileage}</p>
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-white mb-3">Features</h4>
                <div className="flex flex-wrap gap-2">
                  {car.features.map((feature, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-white/5 rounded-full text-sm text-gray-300 border border-white/5"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* Price and action */}
              <div className="flex items-center justify-between pt-6 border-t border-white/10">
                <div>
                  <span className="text-sm text-gray-400">Price per day</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                      ${car.price}
                    </span>
                    <span className="text-gray-400">/day</span>
                  </div>
                </div>
                <button className="px-8 py-3 bg-gradient-to-r from-white to-gray-200 text-black font-semibold rounded-xl hover:from-gray-100 hover:to-white transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg">
                  Book a Ride
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CarModal;