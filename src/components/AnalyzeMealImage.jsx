import React, { useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

export default function AnalyzeMealImage() {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggleModal = () => {
    setIsOpen(!isOpen);
    setResult(null);
    setFile(null);
    setPreview(null);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    setResult(null);
    if (selected) {
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("mealImage", file);

    setLoading(true);
    setResult(null);

    try {
      const res = await axios.post(
        "https://ahmedibrahim1.pythonanywhere.com/api/analyze-meal-image",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setResult(res.data);
    } catch (err) {
      console.error(err);
      setResult({ error: "Failed to analyze image" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-44 right-5 z-50 flex flex-col items-end gap-3">
      {/* Floating Analyze Image Icon */}
      {!isOpen && (
        <button
          onClick={toggleModal}
          className="w-16 h-16 rounded-full bg-primaryDark text-white dark:bg-cyan-300 shadow-lg flex items-center justify-center hover:scale-105 transition"
          title="Analyze Meal"
        >
          🍽️
        </button>
      )}

      {/* Modal with smooth animation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 flex justify-center items-start pt-24 z-50"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="bg-white/90 dark:bg-primaryDark w-[28rem] p-5 flex flex-col rounded-2xl space-y-4 max-h-[80vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">Analyze Meal Image</h3>
                <button
                  className="text-black dark:text-white font-bold"
                  onClick={toggleModal}
                >
                  ✖
                </button>
              </div>

              {/* File Input */}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="input"
              />

              {/* Image Preview */}
              {preview && (
                <div className="flex justify-center">
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-40 rounded-lg shadow-md mt-2"
                  />
                </div>
              )}

              {/* Analyze Button */}
              <button
                className="btn dark:btn-outline"
                onClick={handleAnalyze}
                disabled={!file || loading}
              >
                {loading ? "Analyzing..." : "Analyze"}
              </button>

              {/* Loader */}
              {loading && (
                <div className="flex justify-center items-center mt-2">
                  <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-primaryDark dark:border-gray-50"></div>
                </div>
              )}

              {/* Result */}
              {result && !result.error && result.mealAnalysis && (
                <div className="mt-4 space-y-4">
                  {/* Items Table */}
                  <h4 className="font-bold text-center">Meal Breakdown</h4>
                  <div className="overflow-x-auto">
                    <table className="table-auto w-full border border-gray-400 dark:border-white text-sm">
                      <thead className=" bold">
                        <tr>
                          <th className="px-2 py-1 border border-gray-400 dark:border-white">Item</th>
                          <th className="px-2 py-1 border border-gray-400 dark:border-white">Calories</th>
                          <th className="px-2 py-1 border border-gray-400 dark:border-white">Carbs (g)</th>
                          <th className="px-2 py-1 border border-gray-400 dark:border-white">Fat (g)</th>
                          <th className="px-2 py-1 border border-gray-400 dark:border-white">Protein (g)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.mealAnalysis.items.map((item, idx) => (
                          <tr key={idx} className="text-center">
                            <td className="px-2 py-1 border border-gray-400 dark:border-white">{item.name}</td>
                            <td className="px-2 py-1 border border-gray-400 dark:border-white">{item.calories}</td>
                            <td className="px-2 py-1 border border-gray-400 dark:border-white">{item.carbsG}</td>
                            <td className="px-2 py-1 border border-gray-400 dark:border-white">{item.fatG}</td>
                            <td className="px-2 py-1 border border-gray-400 dark:border-white">{item.proteinG}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="p-3 card rounded-lg">
                    <h4 className="font-semibold text-center mb-2">Totals</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Calories: {result.mealAnalysis.totalCalories}</div>
                      <div>Carbs: {result.mealAnalysis.totalCarbs} g</div>
                      <div>Fat: {result.mealAnalysis.totalFat} g</div>
                      <div>Protein: {result.mealAnalysis.totalProtein} g</div>
                    </div>
                  </div>
                </div>
              )}

              {result?.error && (
                <div className="text-red-500 font-bold">{result.error}</div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
