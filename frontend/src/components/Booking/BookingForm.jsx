import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, User, Phone, Mail, MessageSquare } from "lucide-react";

const BookingForm = ({ car, onBookingSubmit }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    pickupDate: "",
    dropoffDate: "",
    pickupLocation: "",
    dropoffLocation: "",
    message: "",
    insurance: true,
    concierge: true
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    onBookingSubmit({
      ...formData,
      car: car.name,
      totalPrice: car.price * calculateDays() + (formData.insurance ? 49 : 0) + (formData.concierge ? 29 : 0)
    });
    
    setIsSubmitting(false);
  };

  const calculateDays = () => {
    if (!formData.pickupDate || !formData.dropoffDate) return 1;
    const start = new Date(formData.pickupDate);
    const end = new Date(formData.dropoffDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-black/90 via-gray-900/90 to-black/90 border border-white/10 backdrop-blur-xl p-8 shadow-2xl">
        {/* Background effects */}
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />

        {/* Header */}
        <div className="relative mb-8">
          <h2 className="text-3xl font-bold text-white mb-3">
            Complete Your <span className="bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">Booking</span>
          </h2>
          <p className="text-gray-400">
            Please fill in your details to reserve the {car.name}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
                  placeholder="John Smith"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Phone Number *</label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-gray-400">+1</span>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-gray-400">Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
                  placeholder="john@example.com"
                />
              </div>
            </div>
          </div>

          {/* Rental Period */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Rental Period
            </h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Pick-up Date *</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    name="pickupDate"
                    value={formData.pickupDate}
                    onChange={handleChange}
                    min={today}
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Drop-off Date *</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    name="dropoffDate"
                    value={formData.dropoffDate}
                    onChange={handleChange}
                    min={formData.pickupDate || tomorrow}
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
                  />
                </div>
              </div>
            </div>

            {formData.pickupDate && formData.dropoffDate && (
              <div className="p-4 bg-gradient-to-r from-white/5 to-transparent border border-white/10 rounded-xl">
                <p className="text-white">
                  <span className="text-gray-400">Duration:</span> {calculateDays()} {calculateDays() === 1 ? 'day' : 'days'}
                </p>
              </div>
            )}
          </div>

          {/* Locations */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Location Details
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Pick-up Location *</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="pickupLocation"
                    value={formData.pickupLocation}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
                    placeholder="Enter pickup address or choose from locations"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm text-gray-400">Drop-off Location *</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="dropoffLocation"
                    value={formData.dropoffLocation}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
                    placeholder="Enter drop-off address"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Additional Services */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">Additional Services</h3>
            
            <div className="space-y-3">
              <label className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 transition-all">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    name="insurance"
                    checked={formData.insurance}
                    onChange={handleChange}
                    className="w-5 h-5 rounded border-white/20 bg-white/5 checked:bg-amber-500"
                  />
                  <div>
                    <span className="text-white font-medium">Premium Insurance</span>
                    <p className="text-sm text-gray-400">Full coverage with zero deductible</p>
                  </div>
                </div>
                <span className="text-amber-500 font-semibold">+$49</span>
              </label>
              
              <label className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 transition-all">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    name="concierge"
                    checked={formData.concierge}
                    onChange={handleChange}
                    className="w-5 h-5 rounded border-white/20 bg-white/5 checked:bg-amber-500"
                  />
                  <div>
                    <span className="text-white font-medium">Concierge Service</span>
                    <p className="text-sm text-gray-400">Personal driver assistance</p>
                  </div>
                </div>
                <span className="text-amber-500 font-semibold">+$29</span>
              </label>
            </div>
          </div>

          {/* Message */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Special Requests
            </h3>
            
            <div className="space-y-2">
              <label className="text-sm text-gray-400">Additional Notes (Optional)</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all resize-none"
                placeholder="Any special requirements or preferences..."
              />
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 ${
              isSubmitting
                ? 'bg-gray-600 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-black hover:shadow-xl hover:shadow-amber-500/25'
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing Booking...
              </span>
            ) : (
              `Confirm Booking - $${car.price * calculateDays() + (formData.insurance ? 49 : 0) + (formData.concierge ? 29 : 0)}`
            )}
          </button>

          <p className="text-center text-sm text-gray-500">
            By completing this booking, you agree to our Terms of Service and Privacy Policy
          </p>
        </form>
      </div>
    </motion.div>
  );
};

export default BookingForm;