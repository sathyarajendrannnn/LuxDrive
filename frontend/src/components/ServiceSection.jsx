import React from "react";
import { MoveRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import sedan from "../assets/sedan.jpg";
import suv from "../assets/suv.jpg";
import ev from "../assets/ev.jpg";
import coupe from "../assets/coupe.jpg";
import luxury from "../assets/luxury.jpg";
import sports from "../assets/sports.jpg";
import business from "../assets/business.jpg";
import family from "../assets/family.jpg";
import weekend from "../assets/weekend.jpg";
import events from "../assets/events.jpg";

// Import the video
import carVideo from "../assets/car.mp4";

export default function ServiceSection() {
  const navigate = useNavigate();

  const services = [
    { title: "Luxury Sedans", img: sedan, desc: "Premium comfort, smooth performance, and a refined driving experience." },
    { title: "SUVs & Crossovers", img: suv, desc: "Spacious, safe, and versatile vehicles ideal for families and adventures." },
    { title: "Electric Vehicles", img: ev, desc: "Eco-friendly modern mobility with advanced technology and silent power." },
    { title: "Coupe Class", img: coupe, desc: "Bold styling, premium interiors, and a sleek road presence." },
    { title: "Executive Luxury", img: luxury, desc: "Top-tier comfort for business-class travelers and VIP transfers." },
    { title: "Sport Performance", img: sports, desc: "High-performance machines engineered for thrilling drives." },
  ];

  const occasionItems = [
    { title: "Business Trips", img: business },
    { title: "Family Vacations", img: family },
    { title: "Weekend Getaways", img: weekend },
    { title: "Special Events", img: events },
  ];

  const premiumCards = [
    { title: "Elite Chauffeur Experience", desc: "Travel with professionally trained chauffeurs ensuring absolute comfort." },
    { title: "Priority Concierge Support", desc: "Instant responses, premium support handling, and seamless assistance." },
    { title: "Exclusive Membership Benefits", desc: "Earn points, enjoy upgrades, and unlock premium-only rewards." },
  ];

  return (
    <section className="w-full bg-black text-white py-28">
      <div className="max-w-6xl mx-auto px-6">

        {/* ---------------- Premium Header ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mb-20"
        >
          <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-gray-200 to-white bg-clip-text text-transparent">
            Premium Services
          </h2>

          <div className="w-35 h-[3px] bg-white mt-4 rounded-full shadow-[0_0_25px_white]" />
          <p className="text-gray-300 mt-5 max-w-2xl text-lg">
            Discover vehicles crafted for luxury, performance, and world-class experience.
          </p>
        </motion.div>

        {/* ---------------- 6 CARDS WITH 3D TILT ---------------- */}
        <div className="grid md:grid-cols-3 gap-8">
          {services.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              viewport={{ once: true }}
              whileHover={{
                rotateX: 10,
                rotateY: -10,
                scale: 1.06,
              }}
              onClick={() => navigate("/cars")}
              className="group relative overflow-hidden rounded-3xl bg-[#111] border border-white/10 hover:border-white/40 transition-all cursor-pointer"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="absolute inset-0 bg-cover bg-center opacity-60 group-hover:opacity-90 transition-all duration-500"
                style={{ backgroundImage: `url(${s.img})` }}
              />

              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all" />

              <div className="relative p-8 flex flex-col justify-end h-80">
                <h3 className="text-2xl font-semibold mb-3">{s.title}</h3>
                <p className="text-gray-300 text-sm mb-6">{s.desc}</p>

                <div className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <MoveRight />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="flex justify-end mt-12">
          <button
            onClick={() => navigate("/cars")}
            className="inline-flex items-center gap-2 px-6 py-3 text-lg bg-white/5 border border-white/20 backdrop-blur-lg rounded-xl hover:bg-white hover:text-black transition-all"
          >
            View All Cars <MoveRight size={20} />
          </button>
        </motion.div>

        {/* ---------------- VIDEO SECTION ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mt-10"
        >
          <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-gray-300 to-gray-100 bg-clip-text text-transparent mb-6">
            Experience Luxury in Motion
          </h2>
          <div className="w-40 h-[3px] bg-white mt-4 rounded-full shadow-[0_0_25px_white]" /><br>
          </br>
          <p className="text-gray-400 max-w-xl mb-10">
            Watch our premium fleet in action — elegance and performance combined.
          </p>

          <div className="relative rounded-3xl overflow-hidden border border-white/20 group">
            <video
              className="w-full h-auto max-h-[600px] object-cover"
              autoPlay
              muted
              loop
              playsInline
            >
              <source src={carVideo} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            
            {/* Overlay gradient for better text visibility if needed */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            {/* Optional play/pause controls overlay */}
            <div className="absolute bottom-6 right-6 flex items-center gap-2 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full">
              <span className="text-sm text-gray-300">Auto-play</span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            </div>
          </div>
        </motion.div>

        {/* ---------------- Occasion Cards ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="mt-20"
        >
          <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-gray-300 to-gray-100 bg-clip-text text-transparent mb-6">
            Perfect Ride for Every Occasion
          </h2>
          <div className="w-40 h-[3px] bg-white mt-4 rounded-full shadow-[0_0_25px_white]" /><br>
          </br>

          <p className="text-gray-400 max-w-xl mb-10">
            Business, family, travel or celebrations — we have the perfect vehicle.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {occasionItems.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ rotateX: 6, rotateY: -6, scale: 1.04 }}
                onClick={() => navigate("/cars")}
                className="group relative rounded-2xl overflow-hidden bg-[#111]/70 border border-white/10 hover:border-white/30 backdrop-blur-md cursor-pointer"
                style={{ transformStyle: "preserve-3d" }}
              >
                <img src={item.img}
                  className="w-full h-44 object-cover opacity-80 group-hover:opacity-100 transition-all duration-700 group-hover:scale-[1.08]"
                  alt=""
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <h3 className="absolute bottom-4 left-4 text-lg font-semibold">{item.title}</h3>
              </motion.div>
            ))}
          </div>

          <div className="flex justify-end mt-8">
            <button
              onClick={() => navigate("/cars")}
              className="px-6 py-3 rounded-full text-sm bg-white/10 border border-white/20 hover:bg-white/20 transition-all backdrop-blur-md flex items-center gap-2"
            >
              See All Cars <MoveRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* ---------------- PREMIUM FEATURE CARDS ---------------- */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          {premiumCards.map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ rotateX: 6, rotateY: -6, scale: 1.04 }}
              className="p-8 rounded-2xl bg-[#111]/60 border border-white/10 backdrop-blur-xl hover:border-white/40 shadow-xl"
              style={{ transformStyle: "preserve-3d" }}
            >
              <h3 className="text-2xl font-semibold mb-3 bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
                {card.title}
              </h3>
              <p className="text-gray-400">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}