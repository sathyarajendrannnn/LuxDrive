import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom"; // Add this import
import CarCard from "./CarCard";
import CarModal from "./CarModal";

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5002';

const CarsSection = () => {
  const navigate = useNavigate(); // Add this
  const [selectedCar, setSelectedCar] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch(`${API_BASE}/api/cars`)
      .then(res => res.json())
      .then(data => {
        if (!mounted) return;
        setCars(data);
        setLoading(false);
      })
      .catch(err => {
        if (!mounted) return;
        setError('Failed to load cars');
        setLoading(false);
      });
    return () => { mounted = false };
  }, []);

  // Get unique brands
  const brands = ["All", ...new Set(cars.map(car => car.brand))];

  // Filter cars
  const filteredCars = cars.filter(car => {
    const matchesSearch = car.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (car.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = selectedBrand === "All" || car.brand === selectedBrand;
    return matchesSearch && matchesBrand;
  });

  // Update the handleViewDetails function
  const handleViewDetails = (car) => {
    // Navigate to booking page instead of showing modal
    navigate('/booking', { state: { car } });
  };

  return (
    <section className="min-h-screen bg-black text-white pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              Luxury Fleet
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
            Discover our exclusive collection of premium vehicles, each selected for its exceptional quality and driving experience.
          </p>

          {/* Search and filter */}
          <div className="flex flex-col md:flex-row gap-4 justify-center mb-8">
            <div className="relative max-w-md w-full">
              <input
                type="text"
                placeholder="Search cars by name or features..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-6 py-3 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-white/30 transition-all"
              />
              <svg
                className="absolute right-4 top-3.5 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {brands.map((brand) => (
                <button
                  key={brand}
                  onClick={() => setSelectedBrand(brand)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                    selectedBrand === brand
                      ? "bg-white text-black"
                      : "bg-white/5 hover:bg-white/10 text-gray-300"
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="flex justify-center gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-white">{cars.length}</div>
              <div className="text-gray-400">Premium Cars</div>
            </div>
            <div className="h-12 w-px bg-white/10" />
            <div>
              <div className="text-3xl font-bold text-white">{new Set(cars.map(c => c.brand)).size}</div>
              <div className="text-gray-400">Brands</div>
            </div>
            <div className="h-12 w-px bg-white/10" />
            <div>
              <div className="text-3xl font-bold text-white">{cars.length ? Math.min(...cars.map(c => c.price)) : '-'}</div>
              <div className="text-gray-400">From Price/Day</div>
            </div>
          </div>
        </motion.div>

        {/* Cars Grid */}
        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading cars...</div>
        ) : error ? (
          <div className="text-center py-20 text-red-400">{error}</div>
        ) : filteredCars.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                onViewDetails={handleViewDetails} // Pass the function
              />
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🚗</div>
            <h3 className="text-2xl font-semibold text-white mb-2">No cars found</h3>
            <p className="text-gray-400">Try adjusting your search or filter criteria</p>
          </div>
        )}

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 p-8 bg-gradient-to-r from-white/5 to-transparent border border-white/10 rounded-2xl backdrop-blur-sm"
        >
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl mb-2">🌟</div>
              <h4 className="text-xl font-semibold mb-2">Premium Selection</h4>
              <p className="text-gray-400">Carefully curated luxury vehicles</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">⚡</div>
              <h4 className="text-xl font-semibold mb-2">Flexible Booking</h4>
              <p className="text-gray-400">Hourly, daily, or monthly rentals</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-2">🛡️</div>
              <h4 className="text-xl font-semibold mb-2">Full Insurance</h4>
              <p className="text-gray-400">Comprehensive coverage included</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* You can remove the modal since we're navigating to booking page */}
      {/* <CarModal
        car={selectedCar}
        isOpen={!!selectedCar}
        onClose={() => setSelectedCar(null)}
      /> */}
    </section>
  );
};

export default CarsSection; // Make sure this is the default export