import React, { useEffect, useState } from "react";
import Card from "../Card";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";

export default function WorkoutExercises({ workoutId }) {
  const [exercises, setExercises] = useState([]);
  const [allExercises, setAllExercises] = useState([]);
  const [form, setForm] = useState({
    exerciseName: "",
    sets: 1,
    reps: null,
    duration: null,
    calories: 0,
    orderInWorkout: 1,
    notes: "",
  });
  const [editingExercise, setEditingExercise] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const API_URL = "http://localhost:8080/api";
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (workoutId) {
      fetchWorkoutExercises();
      fetchAllExercises();
    }
  }, [workoutId]);

  async function fetchWorkoutExercises() {
    try {
      const res = await axios.get(`${API_URL}/workouts/${workoutId}/exercises`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExercises(res.data);
    } catch (err) {
      console.error("Error fetching workout exercises:", err);
      toast.error("Failed to load workout exercises");
    }
  }

  async function fetchAllExercises() {
    try {
      const res = await axios.get(`${API_URL}/exercises`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllExercises(res.data);
    } catch (err) {
      console.error("Error fetching all exercises:", err);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!workoutId) return toast.error("Select a workout first");

    try {
      if (editingExercise) {
        await axios.put(
          `${API_URL}/workouts/${workoutId}/exercises/${editingExercise.id}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Exercise updated");
        setEditingExercise(null);
      } else {
        await axios.post(`${API_URL}/workouts/${workoutId}/exercises`, [form], {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Exercise added");
      }
      setForm({
        exerciseName: "",
        sets: 1,
        reps: null,
        duration: null,
        calories: 0,
        orderInWorkout: exercises.length + 1,
        notes: "",
      });
      setShowForm(false);
      fetchWorkoutExercises();
    } catch (err) {
      console.error("Error saving exercise:", err);
      toast.error("Failed to save exercise");
    }
  }

  function handleEdit(ex) {
    setEditingExercise(ex);
    setForm({
      exerciseName: ex.exerciseName || "",
      sets: ex.sets || 1,
      reps: ex.reps,
      duration: ex.duration,
      calories: ex.calories || 0,
      orderInWorkout: ex.orderInWorkout || 1,
      notes: ex.notes || "",
    });
    setShowForm(true);
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`${API_URL}/workouts/${workoutId}/exercises/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Exercise removed");
      fetchWorkoutExercises();
    } catch (err) {
      console.error("Error deleting exercise:", err);
      toast.error("Failed to delete exercise");
    }
  }

  if (!workoutId) return <p>Select a workout first</p>;

  return (
    <div className="flex flex-col gap-5">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Add Exercise Button */}
      {!showForm && (
        <button
          className="btn dark:btn-outline px-4 py-1 text-sm w-max mb-4"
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
          <Card title={editingExercise ? "Edit Exercise" : "Add Exercise to Workout"}>
            <form className="grid grid-cols-2 gap-3" onSubmit={handleSubmit}>
              <div className="col-span-2">
                <label className="label">Exercise</label>
                <select
                  className="input-select"
                  value={form.exerciseName}
                  onChange={(e) => setForm({ ...form, exerciseName: e.target.value })}
                  required
                >
                  <option value=""className="input-option">Select Exercise</option>
                  {allExercises.map((ex) => (
                    <option className="input-option" key={ex.id} value={ex.name}>{ex.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Sets</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={form.sets}
                  onChange={(e) => setForm({ ...form, sets: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="label">Reps</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={form.reps || ""}
                  onChange={(e) => setForm({ ...form, reps: e.target.value ? Number(e.target.value) : null })}
                />
              </div>
              <div>
                <label className="label">Duration (sec)</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={form.duration || ""}
                  onChange={(e) => setForm({ ...form, duration: e.target.value ? Number(e.target.value) : null })}
                />
              </div>
              <div>
                <label className="label">Calories</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: Number(e.target.value) })}
                />
              </div>
              <div className="col-span-2">
                <label className="label">Notes</label>
                <textarea
                  className="input"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="col-span-2 flex gap-2">
                <button className="btn  mt-2">{editingExercise ? "Update Exercise" : "Add Exercise"}</button>
                <button type="button" className="btn  mt-2" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      {/* List of Exercises */}
      <div title="Workout Exercises">
        <ul className="space-y-2">
          <AnimatePresence>
            {exercises.length === 0 && <p>No exercises in this workout.</p>}
            {exercises.map((ex) => (
              <motion.div
                key={ex.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                layout
                className="flex items-center justify-between p-3 rounded-xl bg-white dark:text-slate-800 dark:bg-sky-200 transition-colors duration-300"
              >
                <div>
                  <strong>{ex.exerciseName}</strong> • {ex.sets} sets
                  {ex.reps !== null && ` x ${ex.reps} reps`}
                  {ex.duration !== null && ` • ${ex.duration}s`}
                  {ex.calories !== 0 && ` • ${ex.calories} cal`}
                </div>
                <div className="flex gap-2">
                  <button className="btn-outline" onClick={() => handleEdit(ex)}>Edit</button>
                  <button className="btn" onClick={() => handleDelete(ex.id)}>Delete</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
