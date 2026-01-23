import React, { useState } from "react";
import { FaBars, FaTimes, FaUserCircle } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);

  // Remove "Contact" from navItems
  const navItems = [
    { title: "Home", link: "/" },
    { title: "Cars", link: "/cars" },
    // { title: "Contact", link: "/contact" }, // REMOVED
  ];

  const handleAuthClick = () => {
    if (isAuthenticated) {
      navigate('/profile');
    } else {
      navigate('/login');
    }
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[90%] md:w-[80%] bg-transparent border border-gray-300 backdrop-blur-xl rounded-full shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex justify-between items-center">

          {/* LOGO */}
          <Link to="/" className="flex items-center">
            <span className="text-white font-bold text-2xl tracking-wide">
              LuxeDrive
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-10">
            {navItems.map((item, index) => (
              <Link
                key={index}
                to={item.link}
                className="text-gray-300 text-lg hover:text-white transition relative group"
              >
                {item.title}
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-black group-hover:w-full transition-all duration-300"></span>
              </Link>
            ))}

            {user?.role === 'admin' && (
              <Link to="/admin" className="text-amber-400 text-lg hover:text-amber-200">Admin</Link>
            )}

            {/* AUTH BUTTON */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/profile"
                  className="flex items-center space-x-2 text-gray-300 hover:text-white transition"
                >
                  <img 
                    src={user?.avatar} 
                    alt={user?.name} 
                    className="w-8 h-8 rounded-full"
                  />
                  <span>{user?.name}</span>
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="text-amber-500 hover:text-amber-400">Admin</Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 bg-white text-black px-4 py-2 rounded-full border hover:border-white hover:bg-black hover:text-white transition"
                >
                  <FaUserCircle className="h-5 w-5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleAuthClick}
                className="flex items-center space-x-2 bg-white text-black px-6 py-2 rounded-full border hover:border-white hover:bg-black hover:text-white transition"
              >
                <FaUserCircle className="h-5 w-5" />
                <span>Login</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={toggleMenu} 
              className="text-black p-2 hover:bg-gray-100 rounded-full transition"
            >
              {isOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-2xl p-4 space-y-2 shadow-lg">
            {navItems.map((item, index) => (
              <Link
                key={index}
                to={item.link}
                onClick={() => setIsOpen(false)}
                className="block text-black px-4 py-3 rounded-lg hover:bg-gray-100 transition border-b border-gray-100 last:border-b-0"
              >
                {item.title}
              </Link>
            ))}

            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setIsOpen(false)}
                  className="block text-black px-4 py-3 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-2">
                    <img 
                      src={user?.avatar} 
                      alt={user?.name} 
                      className="w-6 h-6 rounded-full"
                    />
                    <span>Profile</span>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center space-x-2 bg-black text-white px-6 py-3 rounded-full border border-black hover:bg-gray-800 transition mt-3"
                >
                  <FaUserCircle className="h-5 w-5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleAuthClick}
                className="w-full flex items-center justify-center space-x-2 bg-black text-white px-6 py-3 rounded-full border border-black hover:bg-gray-800 transition mt-3"
              >
                <FaUserCircle className="h-5 w-5" />
                <span>Login</span>
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;