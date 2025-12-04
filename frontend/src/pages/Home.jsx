import React from "react";
import Navbar from "../components/Navbar";
import HomeBanner from "../components/HomeBanner";
import ServiceSection from "../components/ServiceSection";
import Footer from "../components/Footer";
import CTA from "../components/CTA";

function Home() {
  return (
    <div className="Home">
      <Navbar />
      <HomeBanner />
      <ServiceSection />
      <CTA/>
      <Footer />

    </div>
  );
}

export default Home;
