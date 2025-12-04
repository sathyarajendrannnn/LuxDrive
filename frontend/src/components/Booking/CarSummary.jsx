import React from "react";
import { motion } from "framer-motion";

const CarSummary = ({ car, totalPrice, totalDays }) => {
  const formatPrice = (price) => {
    return price.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      className="sticky top-8 h-fit"
    >
      {/* Premium card container */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/90 via-black/90 to-gray-900/90 border border-white/10 backdrop-blur-xl shadow-2xl">
        {/* Glow effect */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-r from-white/10 to-gray-400/10 rounded-full blur-3xl" />

        {/* Car image section */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={car.image}
            alt={car.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Premium badge */}
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 text-xs font-bold bg-gradient-to-r from-amber-500 to-yellow-400 text-black rounded-full">
              PREMIUM SELECTION
            </span>
          </div>
        </div>

        {/* Car details */}
        <div className="p-8">
          {/* Brand and name */}
          <div className="mb-4">
            <span className="text-sm font-medium text-gray-400">{car.brand}</span>
            <h2 className="text-2xl font-bold text-white mt-1">{car.name}</h2>
          </div>

          {/* Price per day */}
          <div className="mb-6">
            <span className="text-sm text-gray-400">Price per day</span>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                ${car.price}
              </span>
              <span className="text-gray-400">/day</span>
            </div>
          </div>

          {/* Specifications grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400">Year</span>
              <p className="text-white font-medium">{car.year}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400">Fuel Type</span>
              <p className="text-white font-medium">{car.fuelType}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400">Transmission</span>
              <p className="text-white font-medium">{car.transmission}</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400">Seating</span>
              <p className="text-white font-medium">{car.seating} Persons</p>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-6" />

          {/* Total price calculation */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Price per day</span>
              <span className="text-white">${car.price}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">× {totalDays} {totalDays === 1 ? 'day' : 'days'}</span>
              <span className="text-white">${car.price * totalDays}</span>
            </div>
            
            {/* Optional services */}
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Premium Insurance</span>
              <span className="text-white">$49</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Concierge Service</span>
              <span className="text-white">$29</span>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center pt-4 border-t border-white/10">
              <span className="text-lg font-semibold text-white">Total Amount</span>
              <div className="text-right">
                <div className="text-2xl font-bold bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">
                  {formatPrice(totalPrice)}
                </div>
                <span className="text-xs text-gray-400">Including all fees</span>
              </div>
            </div>
          </div>

          {/* Features list */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <h4 className="text-sm font-semibold text-white mb-3">INCLUDED FEATURES</h4>
            <div className="flex flex-wrap gap-2">
              {car.features.map((feature, index) => (
                <span
                  key={index}
                  className="px-3 py-1 text-xs bg-white/5 rounded-full text-gray-300 border border-white/5"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CarSummary;