// src/pages/Nutrition.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import { motion } from "framer-motion";
import "react-toastify/dist/ReactToastify.css";
import Chatbot from "../Chatbot";
import GeneratePlan from "../GeneratePlane";
import AnalyzeMealImage from "../AnalyzeMealImage";

export default function Nutrition() {
  const token = localStorage.getItem("token");
  const BASE_URL = "http://localhost:8080/api/nutrition";

  const emptyNutrition = {
    name: "",
    caloriesPer100g: "",
    proteinPer100g: "",
    carbsPer100g: "",
    fatsPer100g: "",
    fiberPer100g: "",
    sugarPer100g: "",
    category: "",
  };

  const [nutritions, setNutritions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingNutrition, setEditingNutrition] = useState(emptyNutrition);
  const [editingId, setEditingId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ sort: "", min_calories: "", max_calories: "" });

  // --- Fetch categories ---
  useEffect(() => {
    const fetchCategories = async () => {
      // match backend enum
      const uniqueCategories = ["MEAT", "VEGETABLE", "FRUIT", "DAIRY", "GRAIN", "BEVERAGE", "OTHER"];
      setCategories(uniqueCategories);
    };
    fetchCategories();
  }, []);

  // --- Fetch nutritions ---
  const fetchNutritions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(BASE_URL, {
        headers: { Authorization: `Bearer ${token}` },
        params: filters,
      });
      setNutritions(res.data);
    } catch (err) {
      toast.error("Failed to fetch nutritions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNutritions();
  }, []);

  // --- Save nutrition ---
  const saveNutrition = async () => {
    if (
      !editingNutrition.name ||
      !editingNutrition.caloriesPer100g ||
      !editingNutrition.proteinPer100g ||
      !editingNutrition.carbsPer100g ||
      !editingNutrition.fatsPer100g ||
      !editingNutrition.category
    ) {
      toast.warning("Please fill in all required fields");
      return;
    }

    try {
      const payload = {
        ...editingNutrition,
        caloriesPer100g: parseFloat(editingNutrition.caloriesPer100g),
        proteinPer100g: parseFloat(editingNutrition.proteinPer100g),
        carbsPer100g: parseFloat(editingNutrition.carbsPer100g),
        fatsPer100g: parseFloat(editingNutrition.fatsPer100g),
        fiberPer100g: editingNutrition.fiberPer100g
          ? parseFloat(editingNutrition.fiberPer100g)
          : undefined,
        sugarPer100g: editingNutrition.sugarPer100g
          ? parseFloat(editingNutrition.sugarPer100g)
          : undefined,
      };

      if (editingId) {
        await axios.patch(`${BASE_URL}/${editingId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Nutrition updated successfully");
      } else {
        await axios.post(BASE_URL, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Nutrition added successfully");
      }

      setEditingNutrition(emptyNutrition);
      setEditingId(null);
      setShowForm(false);
      fetchNutritions();
    } catch {
      toast.error("Action failed");
    }
  };

  const editNutrition = (n) => {
    setEditingNutrition(n);
    setEditingId(n.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteNutrition = (id) => {
    toast.info(
      <div>
        <p className="mb-2">Are you sure you want to delete this nutrition?</p>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await axios.delete(`${BASE_URL}/${id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                toast.dismiss();
                toast.success("Nutrition deleted successfully!");
                fetchNutritions();
              } catch {
                toast.dismiss();
                toast.error("Delete failed");
              }
            }}
          >
            Yes, delete
          </button>
          <button
            className="px-3 py-1 bg-gray-300 rounded"
            onClick={() => toast.dismiss()}
          >
            Cancel
          </button>
        </div>
      </div>,
      { autoClose: false }
    );
  };

  // Category-based images mapped to backend enums
  const categoryImages = {
    MEAT: "https://foodish-api.com/images/burger/burger5.jpg",
    VEGETABLE: "https://foodish-api.com/images/pizza/pizza1.jpg",
    FRUIT: "https://foodish-api.com/images/dessert/dessert5.jpg",
    DAIRY: "https://foodish-api.com/images/pizza/pizza9.jpg",
    GRAIN: "https://foodish-api.com/images/pasta/pasta3.jpg",
    BEVERAGE: "https://foodish-api.com/images/pasta/pasta2.jpg",
    OTHER: "https://foodish-api.com/images/burger/burger2.jpg",
  };

  return (
    <div className="p-6 space-y-12">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      
      
        <AnalyzeMealImage/>
          <GeneratePlan/>
            <Chatbot/>
      {/* Hero Section */}
      <motion.div
        className="text-center space-y-3"
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-4xl font-bold">🍕 Nutrition Manager</h1>
        <p className="text-gray-600 dark:text-white">
          Track, manage, and explore nutrition values of your favorite foods.
        </p>
      </motion.div>

      {/* Category Grid Section */}
      <motion.div
        className="grid grid-cols-2 md:grid-cols-4 gap-6"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        {categories.map((cat, i) => (
          <motion.div
            key={i}
            className="rounded-xl shadow-md bg-white dark:bg-beige text-slate-800 overflow-hidden"
            whileHover={{ scale: 1.08 }}
          >
            <img
              src={categoryImages[cat]}
              alt={cat}
              className="h-32 w-full object-cover"
            />
            <div className="p-3 text-center">
              <h4 className="font-semibold">{cat}</h4>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Add Nutrition Button */}
      <div className="text-center">
        <button
          className="px-6 py-2 rounded-full shadow-md btn dark:btn-outline text-white hover:bg-blue-900"
          onClick={() => {
            setShowForm(true);
            setEditingNutrition(emptyNutrition);
            setEditingId(null);
          }}
        >
          + Add Nutrition
        </button>
      </div>

      {/* Filters */}
      <motion.div
        className="card space-y-3"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="font-semibold text-lg">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="number"
            placeholder="Min calories"
            className="input"
            value={filters.min_calories}
            onChange={(e) =>
              setFilters({ ...filters, min_calories: e.target.value })
            }
          />
          <input
            type="number"
            placeholder="Max calories"
            className="input"
            value={filters.max_calories}
            onChange={(e) =>
              setFilters({ ...filters, max_calories: e.target.value })
            }
          />
          <select
            className="input-select"
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
          >
            <option value="" className="input-option">
              Sort by...
            </option>
            <option value="name" className="input-option">
              Name
            </option>
            <option value="caloriesPer100g" className="input-option">
              Calories
            </option>
            <option value="proteinPer100g" className="input-option">
              Protein
            </option>
          </select>
        </div>
        <button className="btn" onClick={fetchNutritions}>
          Apply Filters
        </button>
      </motion.div>

      {/* Form */}
      {showForm && (
        <motion.div
          className="card space-y-3"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <h2 className="font-semibold">
            {editingId ? "Edit Nutrition" : "Add Nutrition"}
          </h2>
          {Object.keys(emptyNutrition)
            .filter((k) => k !== "category")
            .map((key) => (
              <input
                key={key}
                type={key === "name" ? "text" : "number"}
                placeholder={key}
                className="input"
                value={editingNutrition[key]}
                onChange={(e) =>
                  setEditingNutrition({
                    ...editingNutrition,
                    [key]: e.target.value,
                  })
                }
              />
            ))}
          <select
            className="input-select"
            value={editingNutrition.category}
            onChange={(e) =>
              setEditingNutrition({
                ...editingNutrition,
                category: e.target.value,
              })
            }
          >
            <option value="" className="input-option">
              Select category
            </option>
            {categories.map((c) => (
              <option className="input-option" key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="flex gap-3">
            <button className="btn" onClick={saveNutrition}>
              {editingId ? "Save Changes" : "Add Nutrition"}
            </button>
            <button
              className="btn-outline"
              onClick={() => {
                setEditingNutrition(emptyNutrition);
                setEditingId(null);
                setShowForm(false);
              }}
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}

      {/* Nutrition List */}
      <motion.div
        className="card overflow-x-auto"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="font-semibold mb-3">Nutrition List</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="w-full min-w-[600px] border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Name</th>
                <th className="text-left p-2">Calories</th>
                <th className="text-left p-2">Protein</th>
                <th className="text-left p-2">Carbs</th>
                <th className="text-left p-2">Category</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {nutritions.map((n) => (
                <motion.tr
                  key={n.id}
                  className="border-b"
                  whileHover={{ scale: 1.02 }}
                >
                  <td className="p-2">{n.name}</td>
                  <td className="p-2">{n.caloriesPer100g}</td>
                  <td className="p-2">{n.proteinPer100g}</td>
                  <td className="p-2">{n.carbsPer100g}</td>
                  <td className="p-2">{n.category}</td>
                  <td className="p-2 space-x-2">
                    <button
                      className="btn-outline"
                      onClick={() => editNutrition(n)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn"
                      onClick={() => deleteNutrition(n.id)}
                    >
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))}
              {nutritions.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    No nutritions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </motion.div>

      {/* Tips Section */}
      <motion.div
        className="card space-y-2"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="text-xl font-bold">💡 Nutrition Tips</h2>
        <ul className="list-disc list-inside text-gray-600 dark:text-gray-100">
          <li>Eat a variety of fruits and vegetables daily.</li>
          <li>Choose whole grains over refined ones.</li>
          <li>Stay hydrated throughout the day.</li>
          <li>Balance proteins, fats, and carbs in meals.</li>
        </ul>
      </motion.div>
    </div>
  );
}
