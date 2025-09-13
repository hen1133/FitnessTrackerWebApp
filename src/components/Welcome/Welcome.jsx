// HeroSection.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Github, Linkedin, Twitter, Instagram } from "lucide-react";

import image from "../../assets/images/image.png";
import image2 from "../../assets/images/image2.jpg";
import image1 from "../../assets/images/image1.png";
import image3 from "../../assets/images/image7.png";

// import image3 from "../../assets/images/image3.png";

export default function Welcome() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

  const images = [image, image1, image2, image3];

  // Auto-slide every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [images.length]);

  const handleGetStarted = () => {
    navigate("/register");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      {/* Image Slider Section */}
      <div className="w-full max-w-3xl relative overflow-hidden rounded-2xl shadow-lg">
        <img
          src={images[currentIndex]}
          alt="Fitness Hero"
          className="w-full h-100 object-cover transition-all duration-700 ease-in-out"
        />

        {/* Dots Navigation */}
        <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {images.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-3 h-3 rounded-full ${
                currentIndex === idx ? "bg-blue-900" : "bg-gray-400"
              }`}
            ></button>
          ))}
        </div>
      </div>

      {/* Button */}
      <button
        onClick={handleGetStarted}
        className="mt-6 px-6 py-3 bg-blue-900 text-white rounded-xl shadow hover:bg-blue-800 transition"
      >
        Get Started
      </button>

      {/* About Me Section */}
      <div className="mt-10 max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-gray-500">About Us</h2>
        <p className="mt-4 text-gray-500">
          Welcome to our fitness tracker app! 🚀  
          We help you stay on top of your workouts, track health stats, and achieve your goals while connecting with a supportive community.
        </p>

        {/* Social Links */}
        {/* <div className="mt-6 flex justify-center space-x-6">
          <a
            href="https://github.com/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-black transition"
          >
            <Github size={24} />
          </a>
          <a
            href="https://linkedin.com/in/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-blue-700 transition"
          >
            <Linkedin size={24} />
          </a>
          <a
            href="https://twitter.com/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-sky-500 transition"
          >
            <Twitter size={24} />
          </a>
          <a
            href="https://instagram.com/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-600 hover:text-pink-500 transition"
          >
            <Instagram size={24} />
          </a>
        </div> */}
      </div>
    </div>
  );
}
