import React, { useEffect, useState } from "react";
import Card from "../Card";
import axios from "axios";
import WorkoutExercises from "../WorkoutExercises/WorkoutExercises"; 
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [form, setForm] = useState({ name: "", description: "", isShared: false });
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [showForm, setShowForm] = useState(false); // <-- toggle form
  const API_URL = "http://localhost:8080/api";
  const token = localStorage.getItem("token");

  useEffect(() => { fetchWorkouts(); }, []);

  async function fetchWorkouts() {
    try {
      const res = await axios.get(`${API_URL}/workouts?sort=name`, { headers: { Authorization: `Bearer ${token}` } });
      setWorkouts(res.data);
    } catch (err) {
      console.error("Error fetching workouts:", err);
      toast.error("Failed to load workouts");
    }
  }

async function handleSubmit(e) {
  e.preventDefault();
  try {
    const payload = {
      ...form,
      isShared: Boolean(form.isShared), // ensure boolean
    };

    if (editingWorkout) {
      await axios.put(`${API_URL}/workouts/${editingWorkout.id}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      toast.success("Workout updated successfully");
      setEditingWorkout(null);
    } else {
      await axios.post(`${API_URL}/workouts`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      toast.success("Workout created successfully");
    }

    setForm({ name: "", description: "", isShared: false });
    setShowForm(false);
    fetchWorkouts();
  } catch (err) {
    console.error("Error saving workout:", err);
    toast.error("Failed to save workout");
  }
}


  function handleEdit(workout) {
    setEditingWorkout(workout);
    setForm({
      name: workout.name,
      description: workout.description || "",
      isShared: workout.isShared,
    });
    setShowForm(true); // show form on edit
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`${API_URL}/workouts/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      toast.success("Workout deleted successfully");
      if (selectedWorkout?.id === id) setSelectedWorkout(null);
      fetchWorkouts();
    } catch (err) {
      console.error("Error deleting workout:", err);
      toast.error("Failed to delete workout");
    }
  }

  return (
    <div className="p-6 min-h-screen transition-colors duration-500">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Add Workout Button */}
      {!showForm && (
        <button
          className="btn dark:btn-outline mb-4"
          onClick={() => { setShowForm(true); setEditingWorkout(null); }}
        >
          Add Workout
        </button>
      )}

      {/* Workout Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card title={editingWorkout ? "Edit Workout" : "Log Workout"}>
            <form className="grid gap-4" onSubmit={handleSubmit}>
              <div>
                <label className="label">Workout Name</label>
                <input
                  className="input focus:ring-2 focus:ring-blue-400 transition-all duration-300"
                  type="text"
                  placeholder="e.g., Cardio Blast"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="input resize-none focus:ring-2 focus:ring-blue-400 transition-all duration-300"
                  placeholder="Workout description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isShared}
                  onChange={(e) => setForm({ ...form, isShared: e.target.checked })}
                />
                <span className="text-gray-700 dark:text-gray-300">Shared Workout?</span>
              </div>
              <div className="flex gap-2">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn mt-2">
                  {editingWorkout ? "Update Workout" : "Save Workout"}
                </motion.button>
                <button type="button" className="btn-outline mt-2" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {/* Workouts Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {workouts.map((w) => (
          <motion.div
            key={w.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.03 }}
            className="relative rounded-2xl shadow-lg overflow-hidden cursor-pointer bg-white dark:bg-sky-200 p-6 transition-all duration-300"
            onClick={() => setSelectedWorkout(w)}
          >
            <h3 className="text-xl font-bold mb-2 dark:text-slate-900">{w.name}</h3>
            {w.description && <p className="text-gray-600 dark:text-gray-800">{w.description}</p>}
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button className="btn-outline" onClick={(e) => { e.stopPropagation(); handleEdit(w); }}>Edit</button>
              <button className="btn" onClick={(e) => { e.stopPropagation(); handleDelete(w.id); }}>Delete</button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Selected Workout */}
      {selectedWorkout && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mt-6">
          <div title={`Exercises for ${selectedWorkout.name}`}>
            <WorkoutExercises workoutId={selectedWorkout.id} />
          </div>
        </motion.div>
      )}
    </div>
  );
}
