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
      hasWeights: exercise.hasWeights,
      trackingMode: exercise.trackingMode || "TIME",
      category: exercise.category || "MIXED",
    });
    setShowForm(true);
  }

  // Confirm delete
  function confirmDelete(exercise) {
    toast.info(
      <div>
        <p className="mb-2">Delete exercise "{exercise.name}"?</p>
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className=" px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await axios.delete(`${API_URL}/exercises/${exercise.id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                toast.success("Exercise deleted");
                fetchExercises();
              } catch (err) {
                console.error("Error deleting exercise:", err);
                toast.error("Failed to delete exercise");
              } finally {
                toast.dismiss();
              }
            }}
          >
            Yes, delete
          </motion.button>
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
  }

  return (
    <div className="flex flex-col gap-5">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Add Exercise Button */}
      {!showForm && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="btn dark:btn-outline px-4 py-1 text-sm w-max mb-4"
          onClick={() => { setShowForm(true); setEditingExercise(null); }}
        >
          + Add Exercise
        </motion.button>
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
                  <option value="STRENGTH" className="input-option">STRENGTH</option>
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
                  <option value="REPS" className="input-option">REPS</option>
                </select>
              </div>

              <div className="col-span-2 flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="btn mt-2"
                >
                  {editingExercise ? "Update Exercise" : "Save Exercise"}
                </motion.button>
                <button
                  type="button"
                  className="btn-outline mt-2"
                  onClick={() => setShowForm(false)}
                >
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
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-xl 
                           bg-skyBrand/10 dark:bg-skyBrand/20 
                           text-black dark:text-slate-100 
                           transition-colors duration-300"
              >
                <div className="flex items-center gap-3">
                  {ex.imageUrl && (
                    <img
                      src={ex.imageUrl}
                      alt={ex.name}
                      className="w-16 h-16 object-cover rounded-lg border"
                    />
                  )}
                  <div>
                    <strong>{ex.name}</strong>
                    {ex.description && <p className="text-sm">{ex.description}</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn-outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(ex);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="btn hover:opacity-90"
                    onClick={(e) => {
                      e.stopPropagation();
                      confirmDelete(ex);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Card>

      {/* 🔹 Recommended Exercises Section */}
      <h2 className="text-2xl font-bold mt-10 mb-6">Recommended Exercises</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            id: 1,
            title: "Push-Ups",
            desc: "Build upper body strength with classic push-ups.",
            img: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=800&q=80",
          },
          {
            id: 2,
            title: "Plank",
            desc: "Strengthen your core with a steady plank hold.",
            img: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=800&q=80",
          },
          {
            id: 3,
            title: "Jumping Jacks",
            desc: "A great warm-up for your cardio workouts.",
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQMa74y49T8Izrz6fqDXMosCLToA3tDIkCKI2H3w9Z_b9eAhECK8AriQMk&s",
          },
        ].map((r) => (
          <motion.div
            key={r.id}
            whileHover={{ scale: 1.03 }}
            className="card overflow-hidden"
          >
            <img
              src={r.img}
              alt={r.title}
              className="w-full h-48 object-cover rounded-xl"
            />
            <div className="mt-4">
              <h3 className="text-lg font-semibold">{r.title}</h3>
              <p className="text-sm text-gray-600 dark:text-white">{r.desc}</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setForm({
                    ...form,
                    name: r.title,
                    description: r.desc,
                    imageUrl: r.img,
                  });
                  setShowForm(true);
                  toast.info("Added to form, click Save to add.");
                }}
                className="mt-3 btn-outline"
              >
                Add to My Exercises
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
