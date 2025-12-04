import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CarsSection from "../components/CarsSection";

function Cars() {
  return (
    <div className="Cars bg-black min-h-screen">
      <Navbar />
      <CarsSection />
      <Footer />
    </div>
  );
}

export default Cars;