import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle, ArrowLeft } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CarSummary from "../components/Booking/CarSummary";
import BookingForm from "../components/Booking/BookingForm";
import { sampleCar } from "../data/sampleCar";

const BookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [car] = useState(location.state?.car || sampleCar);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [totalDays, setTotalDays] = useState(1);

  const calculateTotalPrice = () => {
    const base = car.price * totalDays;
    const insurance = 49;
    const concierge = 29;
    return base + insurance + concierge;
  };

  const handleBookingSubmit = (details) => {
    setBookingDetails(details);
    setBookingComplete(true);

    const existing =
      JSON.parse(localStorage.getItem("luxedrive_bookings")) || [];

    existing.push({
      ...details,
      car,
      id: Date.now(),
      status: "paid",
    });

    localStorage.setItem("luxedrive_bookings", JSON.stringify(existing));
  };

  const handleNewBooking = () => {
    setBookingComplete(false);
    navigate("/cars");
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 pt-24">
        <button
          onClick={() => navigate("/cars")}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Cars
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 pb-20">
        <AnimatePresence mode="wait">
          {bookingComplete ? (
            <BookingConfirmation
              car={car}
              details={bookingDetails}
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
              <CarSummary
                car={car}
                totalPrice={calculateTotalPrice()}
                totalDays={totalDays}
              />

              <BookingForm
                car={car}
                totalPrice={calculateTotalPrice()}
                onBookingSubmit={handleBookingSubmit}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
};

const BookingConfirmation = ({ car, details, onNewBooking }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="max-w-2xl mx-auto text-center"
  >
    <div className="rounded-2xl bg-white/5 border border-white/10 p-10">
      <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-500 flex items-center justify-center">
        <CheckCircle className="w-12 h-12 text-black" />
      </div>

      <h1 className="text-4xl font-bold mb-4">
        Booking <span className="text-green-400">Confirmed</span>
      </h1>

      <p className="text-gray-400 mb-8">
        Your {car.brand} {car.name} booking was successful.
      </p>

      <div className="bg-black/40 rounded-xl p-6 mb-8 text-left">
        <p><b>Pickup:</b> {details.pickupDate}</p>
        <p><b>Drop:</b> {details.dropoffDate}</p>
        <p className="mt-2 text-green-400 font-bold text-xl">
          ₹{details.totalPrice}
        </p>
      </div>

      <button
        onClick={onNewBooking}
        className="px-8 py-3 bg-yellow-400 text-black rounded-xl font-semibold"
      >
        Book Another Car
      </button>
    </div>
  </motion.div>
);

export default BookingPage;
