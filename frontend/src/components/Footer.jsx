import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full bg-gradient-to-b from-[#0b0b0b] via-black to-[#0b0b0b] border-t border-white/10 py-16">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-12">

        {/* Brand */}
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">
            LuxeDrive
          </h1>
          <p className="text-gray-400 mt-4 text-sm leading-relaxed">
            Premium vehicles, professional service, and unmatched luxury — every journey
            with us is unforgettable.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><Link to="/cars">Fleet</Link></li>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/signup">Sign Up</Link></li>
            {/* Removed: <li><Link to="/contact">Contact</Link></li> */}
          </ul>
        </div>

        {/* Social */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-white">Connect</h3>
          <div className="flex gap-4 text-gray-300">
            <i className="ri-instagram-line text-2xl hover:text-white"></i>
            <i className="ri-facebook-circle-line text-2xl hover:text-white"></i>
            <i className="ri-twitter-x-line text-2xl hover:text-white"></i>
          </div>
        </div>
      </div>

      <p className="text-gray-600 text-center text-xs mt-10">
        © {new Date().getFullYear()} LuxeDrive. All Rights Reserved.
      </p>
    </footer>
  );
}