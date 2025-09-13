import React from "react";
import { motion } from "framer-motion";

export default function LoadingOverlay({ show, text }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.3 }}
      className={`fixed inset-0 flex flex-col items-center justify-center bg-black bg-opacity-50 z-50 ${
        show ? "visible" : "invisible"
      }`}
    >
      {/* Spinner (Signup style) */}
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-white border-solid mb-4"></div>
      <p className="text-white text-lg font-semibold">{text}</p>
    </motion.div>
  );
}
