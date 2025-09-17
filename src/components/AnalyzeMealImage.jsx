// src/components/AnalyzeMealImage.jsx
import React, { useState } from "react";
import axios from "axios";

export default function AnalyzeMealImage() {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggleModal = () => {
    setIsOpen(!isOpen);
    setResult(null);
    setFile(null);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResult(null);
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

      {/* Modal Form */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/30 flex justify-center items-start pt-24 z-50">
          <div className="card w-96 p-5 flex flex-col space-y-4 max-h-[80vh] overflow-y-auto">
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

            {/* Analyze Button */}
            <button
              className="btn"
              onClick={handleAnalyze}
              disabled={!file || loading}
            >
              {loading ? "Analyzing..." : "Analyze"}
            </button>

            {/* Loader */}
            {loading && (
              <div className="flex justify-center items-center mt-2">
                <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-primaryDark"></div>
              </div>
            )}

            {/* Result */}
            {result && !result.error && (
              <div className="mt-2 space-y-2">
                <h4 className="font-bold text-center">Analysis Result</h4>
                <pre className="text-sm">{JSON.stringify(result, null, 2)}</pre>
              </div>
            )}

            {result?.error && (
              <div className="text-red-500 font-bold">{result.error}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
