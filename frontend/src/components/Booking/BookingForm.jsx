import React, { useState, useEffect } from "react";
import { CalendarDays, Mail, Phone, User, MapPin, Shield, CreditCard } from "lucide-react";

const BookingForm = ({ car, totalPrice, onBookingSubmit }) => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    pickupDate: "",
    dropoffDate: "",
    pickupLocation: "",
    dropoffLocation: "",
  });

  const [finalAmount, setFinalAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [insurance, setInsurance] = useState(true);
  const [concierge, setConcierge] = useState(true);

  // Calculate amount
  useEffect(() => {
    if (form.pickupDate && form.dropoffDate) {
      const start = new Date(form.pickupDate);
      const end = new Date(form.dropoffDate);
      const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
      
      let amount = car.price * days;
      if (insurance) amount += 49;
      if (concierge) amount += 29;
      
      setFinalAmount(amount);
    }
  }, [form.pickupDate, form.dropoffDate, car.price, insurance, concierge]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!finalAmount) return;

    setLoading(true);
    
    try {
      const loaded = await loadRazorpay();
      if (!loaded) {
        alert("Payment gateway failed to load. Please try again.");
        return;
      }

      const options = {
        key: "rzp_test_RysE5t1IlylMeG",
        amount: finalAmount * 100,
        currency: "INR",
        name: "LuxeDrive",
        description: `Booking for ${car.brand} ${car.name}`,
        image: "https://cdn-icons-png.flaticon.com/512/2206/2206368.png",
        handler: function (response) {
          setLoading(false);
          onBookingSubmit({
            ...form,
            totalPrice: finalAmount,
            paymentId: response.razorpay_payment_id,
            insurance,
            concierge
          });
        },
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone
        },
        theme: {
          color: "#F59E0B"
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setLoading(false);
      alert("Payment initialization failed. Please try again.");
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <form
      onSubmit={handlePayment}
      className="relative rounded-2xl bg-gradient-to-br from-gray-900/90 via-black/90 to-gray-900/90
                 border border-white/10 backdrop-blur-xl p-8 shadow-2xl"
    >
      {/* Background effects */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />
      
      {/* Header */}
      <div className="relative mb-8">
        <h2 className="text-3xl font-bold text-white mb-3">
          Complete Your <span className="bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">Booking</span>
        </h2>
        <p className="text-gray-400">
          Please fill in your details to reserve the {car.brand} {car.name}
        </p>
      </div>

      {/* Personal Information */}
      <div className="space-y-4 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <InputField
            icon={<User className="w-5 h-5" />}
            placeholder="Full Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <InputField
            icon={<Phone className="w-5 h-5" />}
            placeholder="Phone Number"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            required
          />
        </div>
        
        <InputField
          icon={<Mail className="w-5 h-5" />}
          placeholder="Email Address"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />
      </div>

      {/* Rental Dates */}
      <div className="space-y-4 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <InputField
            icon={<CalendarDays className="w-5 h-5" />}
            type="date"
            name="pickupDate"
            value={form.pickupDate}
            onChange={handleChange}
            min={today}
            required
          />
          <InputField
            icon={<CalendarDays className="w-5 h-5" />}
            type="date"
            name="dropoffDate"
            value={form.dropoffDate}
            onChange={handleChange}
            min={form.pickupDate || today}
            required
          />
        </div>
      </div>

      {/* Locations */}
      <div className="space-y-4 mb-6">
        <InputField
          icon={<MapPin className="w-5 h-5" />}
          placeholder="Pickup Location"
          name="pickupLocation"
          value={form.pickupLocation}
          onChange={handleChange}
          required
        />
        <InputField
          icon={<MapPin className="w-5 h-5" />}
          placeholder="Drop-off Location"
          name="dropoffLocation"
          value={form.dropoffLocation}
          onChange={handleChange}
          required
        />
      </div>

      {/* Additional Services */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">Additional Services</h3>
        <div className="space-y-3">
          <ServiceToggle
            icon={<Shield className="w-5 h-5" />}
            label="Premium Insurance"
            description="Full coverage with zero deductible"
            price={49}
            checked={insurance}
            onChange={() => setInsurance(!insurance)}
          />
          <ServiceToggle
            icon={<CreditCard className="w-5 h-5" />}
            label="Concierge Service"
            description="Personal driver assistance"
            price={29}
            checked={concierge}
            onChange={() => setConcierge(!concierge)}
          />
        </div>
      </div>

      {/* Total Amount Display */}
      {finalAmount > 0 && (
        <div className="mb-6 p-4 bg-white/5 rounded-xl border border-white/10">
          <div className="flex justify-between items-center">
            <span className="text-gray-400">Total Amount</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-amber-500 to-yellow-400 bg-clip-text text-transparent">
              ₹{finalAmount.toLocaleString()}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Includes base rate, insurance, and concierge service
          </p>
        </div>
      )}

      {/* Pay Button */}
      <button
        type="submit"
        disabled={loading || !finalAmount}
        className={`w-full py-3.5 rounded-xl font-semibold text-lg transition-all duration-300 ${
          loading
            ? 'bg-gray-600 cursor-not-allowed'
            : 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-black hover:shadow-xl hover:shadow-amber-500/25'
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Processing Payment...
          </span>
        ) : (
          `Pay ₹${finalAmount.toLocaleString()}`
        )}
      </button>

      {/* Security Note */}
      <div className="mt-4 pt-4 border-t border-white/10">
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
          <Shield className="w-4 h-4" />
          <span>Secure payment powered by Razorpay</span>
        </div>
      </div>
    </form>
  );
};

const InputField = ({ icon, ...props }) => (
  <div className="relative">
    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
      {icon}
    </span>
    <input
      {...props}
      className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/20 transition-all"
    />
  </div>
);

const ServiceToggle = ({ icon, label, description, price, checked, onChange }) => (
  <label className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
    checked 
      ? 'bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border-amber-500/30' 
      : 'bg-white/5 border-white/10 hover:bg-white/10'
  }`}>
    <div className="flex items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-5 h-5 rounded border-white/20 bg-white/5 checked:bg-amber-500 focus:ring-amber-500"
      />
      <div className="flex items-center gap-3">
        <span className="text-gray-400">{icon}</span>
        <div>
          <div className="text-white font-medium">{label}</div>
          <div className="text-sm text-gray-400">{description}</div>
        </div>
      </div>
    </div>
    <span className="text-amber-500 font-semibold">+ ₹{price}</span>
  </label>
);

export default BookingForm;