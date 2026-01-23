// src/components/CarsSection/index.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { carsData } from '../../data/carsData';
import { Star, Users, Fuel, Calendar, ArrowRight } from 'lucide-react';

const CarsSection = () => {
  const navigate = useNavigate();

  const handleBookNow = (carId) => {
    localStorage.setItem('selectedCarId', carId);
    navigate('/booking');
  };

  return (
    <section className="min-h-screen bg-black text-white pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            Our <span className="bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">Premium</span> Collection
          </h2>
          <p className="text-gray-400 text-lg max-w-3xl mx-auto">
            Discover the finest selection of luxury vehicles, meticulously curated for extraordinary experiences
          </p>
        </motion.div>

        {/* Cars Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {carsData.slice(0, 6).map((car, index) => (
            <motion.div
              key={car.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900/90 via-black/90 to-gray-900/90 border border-white/10 backdrop-blur-xl hover:border-white/20 transition-all duration-300"
            >
              {/* Car Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={car.image}
                  alt={car.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                
                {/* Premium Badge */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 text-xs font-bold bg-gradient-to-r from-amber-500 to-yellow-400 text-black rounded-full">
                    PREMIUM
                  </span>
                </div>
                
                {/* Price */}
                <div className="absolute top-4 right-4">
                  <span className="text-2xl font-bold text-white">
                    ${car.price}<span className="text-sm text-gray-300">/day</span>
                  </span>
                </div>
              </div>

              {/* Car Details */}
              <div className="p-6">
                <div className="mb-4">
                  <span className="text-sm text-gray-400">{car.brand}</span>
                  <h3 className="text-xl font-bold text-white mb-2">{car.name}</h3>
                  <p className="text-gray-400 text-sm line-clamp-2">{car.description}</p>
                </div>

                {/* Specifications */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">{car.seating} Seats</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Fuel className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">{car.fuelType}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-300">{car.year}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="w-4 h-4 text-amber-500" />
                    <span className="text-gray-300">{car.rating}</span>
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => handleBookNow(car.id)}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-black font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  Book Now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <button
            onClick={() => navigate('/cars')}
            className="px-8 py-3 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2 mx-auto"
          >
            View All Cars
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default CarsSection;