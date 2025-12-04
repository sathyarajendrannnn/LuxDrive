import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cars" element={
            <div className="min-h-screen bg-gray-100 pt-20 flex items-center justify-center">
              <h1 className="text-4xl font-bold">Cars Page - Coming Soon</h1>
            </div>
          } />
          <Route path="/contact" element={
            <div className="min-h-screen bg-gray-100 pt-20 flex items-center justify-center">
              <h1 className="text-4xl font-bold">Contact Page - Coming Soon</h1>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;