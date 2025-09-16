import React, { useEffect, useState } from "react";
import Card from "../Card";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";

export default function Exercises() {
  const [exercises, setExercises] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    imageUrl: "",
    hasWeights: false,
    trackingMode: "TIME",
    category: "MIXED",
  });
  const [editingExercise, setEditingExercise] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const API_URL = "http://localhost:8080/api";
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchExercises();
  }, []);

  async function fetchExercises() {
    try {
      const res = await axios.get(`${API_URL}/exercises`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExercises(res.data);
    } catch (err) {
      console.error("Error fetching exercises:", err);
      toast.error("Failed to fetch exercises");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingExercise) {
        await axios.patch(`${API_URL}/exercises/${editingExercise.id}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Exercise updated");
        setEditingExercise(null);
      } else {
        await axios.post(`${API_URL}/exercises`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Exercise added");
      }
      setForm({
        name: "",
        description: "",
        imageUrl: "",
        hasWeights: false,
        trackingMode: "TIME",
        category: "MIXED",
      });
      setShowForm(false);
      fetchExercises();
    } catch (err) {
      console.error("Error saving exercise:", err);
      toast.error("Failed to save exercise");
    }
  }

  function handleEdit(exercise) {
    setEditingExercise(exercise);
    setForm({
      name: exercise.name || "",
      description: exercise.description || "",
      imageUrl: exercise.imageUrl || "",
      hasWeights: exercise.hasWeights || false,
      trackingMode: exercise.trackingMode || "TIME",
      category: exercise.category || "MIXED",
    });
    setShowForm(true);
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`${API_URL}/exercises/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Exercise deleted");
      fetchExercises();
    } catch (err) {
      console.error("Error deleting exercise:", err);
      toast.error("Failed to delete exercise");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Add Exercise Button */}
      {!showForm && (
        <button
          className="btn px-4 py-1 text-sm dark:btn-outline w-max mb-4"
          onClick={() => { setShowForm(true); setEditingExercise(null); }}
        >
          + Add Exercise
        </button>
      )}

      {/* Add/Edit Exercise Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card title={editingExercise ? "Edit Exercise" : "Add Exercise"}>
            <form className="grid grid-cols-2 gap-3" onSubmit={handleSubmit}>
              <div className="col-span-2">
                <label className="label">Exercise Name</label>
                <input
                  className="input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="col-span-2">
                <label className="label">Description</label>
                <textarea
                  className="input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <label className="label">Image URL</label>
                <input
                  className="input"
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Category</label>
                <select
                  className="input-select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option value="MIXED" className="input-option">MIXED</option>
                  <option value="CARDIO" className="input-option">CARDIO</option>
                  <option value="STRENGTH"className="input-option">STRENGTH</option>
                </select>
              </div>

              <div className="flex items-center gap-2 mt-5">
                <input
                  type="checkbox"
                  checked={form.hasWeights}
                  onChange={(e) => setForm({ ...form, hasWeights: e.target.checked })}
                />
                <span>Has Weights?</span>
              </div>

              <div className="col-span-2">
                <label className="label">Tracking Mode</label>
                <select
                  className="input-select"
                  value={form.trackingMode}
                  onChange={(e) => setForm({ ...form, trackingMode: e.target.value })}
                >
                  <option value="TIME" className="input-option">TIME</option>
                  <option value="REPS"className="input-option">REPS</option>
                </select>
              </div>

              <div className="col-span-2 flex gap-2">
                <button className="btn mt-2">
                  {editingExercise ? "Update Exercise" : "Add Exercise"}
                </button>
                <button type="button" className="btn-outline mt-2" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {/* List Exercises */}
      <Card title="Exercises Library">
        <ul className="space-y-2">
          <AnimatePresence>
            {exercises.length === 0 && <p>No exercises yet.</p>}
            {exercises.map((ex) => (
              <motion.li
                key={ex.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                layout
                className="flex items-center justify-between p-3 rounded-xl dark:text-slate-800 bg-white dark:bg-sky-200 transition-colors duration-300"
              >
                <div>
                  <strong>{ex.name}</strong> {ex.description && `• ${ex.description}`}
                </div>
                <div className="flex gap-2">
                  <button className="btn-outline" onClick={() => handleEdit(ex)}>Edit</button>
                  <button className="btn" onClick={() => handleDelete(ex.id)}>Delete</button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Card>
    </div>
  );
}
