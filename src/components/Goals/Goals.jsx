// src/pages/Goals.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Card from "../Card";
import { motion, AnimatePresence } from "framer-motion";
import Chatbot from './../Chatbot';
import GeneratePlan from './../GeneratePlane';

// --- Animated Text Component ---
function AnimatedHeader() {
  return (
    <motion.h2
      initial={{ opacity: 0, y: -40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, type: "spring" }}
      className="text-xl sm:text-2xl md:text-3xl font-extrabold 
                 text-blue-950 dark:text-white text-center 
                 tracking-wide"
    >
      🌟 Track your Goals Every Day 🌟
    </motion.h2>
  );
}

// --- GoalForm Component ---
function GoalForm({ goalData, onSave, onCancel }) {
  const [goal, setGoal] = useState(goalData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setGoal({ ...goal, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let payload;
    if (goal.id) {
      payload = {
        description: goal.description,
        CurrentWeight: parseFloat(goal.currentWeight),
        status: goal.status,
      };
    } else {
      payload = {
        description: goal.description,
        targetWeight: parseFloat(goal.targetWeight),
        currentWeight: parseFloat(goal.currentWeight),
        deadline: goal.deadline,
        status: goal.status || "NOT_STARTED",
      };
    }

    await onSave(payload, goal.id);
  };

  return (
    <AnimatePresence>
      <motion.div
        key="form"
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        transition={{ duration: 0.4 }}
      >
        <Card title={goal.id ? "Edit Goal" : "Add Goal"}>
          <form className="grid grid-cols-2 gap-4" onSubmit={handleSubmit}>
            <div className="col-span-2">
              <label className="label">Description</label>
              <input
                className="input"
                type="text"
                name="description"
                value={goal.description}
                onChange={handleChange}
                required
              />
            </div>

            {!goal.id && (
              <>
                <div>
                  <label className="label">Target Weight</label>
                  <input
                    className="input"
                    type="number"
                    step="0.1"
                    name="targetWeight"
                    value={goal.targetWeight}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label className="label">Deadline</label>
                  <input
                    className="input"
                    type="date"
                    name="deadline"
                    value={goal.deadline}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="label">Current Weight</label>
              <input
                className="input"
                type="number"
                step="0.1"
                name="currentWeight"
                value={goal.currentWeight}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="label">Status</label>
              <select
                className="w-full px-3 py-2 rounded-xl border border-gray-300 
                           dark:border-gray-600 dark:bg-primaryDark dark:text-slate-100 
                           bg-white text-black shadow-sm focus:outline-none focus:ring-2 
                           focus:ring-blue-400 transition"
                name="status"
                value={goal.status}
                onChange={handleChange}
              >
                <option value="NOT_STARTED">Not Started</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="ACHIEVED">Achieved</option>
                <option value="ABANDONED">Abandoned</option>
              </select>
            </div>

            <div className="col-span-2 flex gap-2">
              <button className="btn" type="submit">
                {goal.id ? "Update Goal" : "Save Goal"}
              </button>
              <button type="button" className="btn-outline" onClick={onCancel}>
                Cancel
              </button>
            </div>
          </form>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}

// --- GoalList Component ---
function GoalList({ goals, onEdit, onDelete }) {
  const getStatusClass = (status) => {
    switch (status) {
      case "NOT_STARTED":
        return "bg-gray-300 text-gray-800 dark:bg-gray-600 dark:text-gray-100";
      case "IN_PROGRESS":
        return "bg-blue-400 text-white dark:bg-blue-600";
      case "ACHIEVED":
        return "bg-green-400 text-white dark:bg-green-600";
      case "ABANDONED":
        return "bg-red-400 text-white dark:bg-red-600";
      default:
        return "";
    }
  };

  return (
    <Card title="Your Goals">
      <div className="overflow-x-auto max-h-96">
        <table className="w-full min-w-[600px] border-collapse text-sm">
          <thead>
            <tr className="border-b dark:border-white/10">
              <th className="text-left p-2 dark:text-slate-100">Description</th>
              <th className="text-left p-2 dark:text-slate-100">Target</th>
              <th className="text-left p-2 dark:text-slate-100">Current</th>
              <th className="text-left p-2 dark:text-slate-100">Deadline</th>
              <th className="text-left p-2 dark:text-slate-100">Status</th>
              <th className="text-left p-2 dark:text-slate-100">Actions</th>
            </tr>
          </thead>
          <tbody>
            {goals.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-4 dark:text-slate-100">
                  No goals found
                </td>
              </tr>
            )}
            <AnimatePresence>
              {goals.map((goal, index) => (
                <motion.tr
                  key={goal.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  transition={{ delay: index * 0.1 }}
                  className="hover:bg-beige/30 dark:hover:bg-white/20 transition"
                >
                  <td className="p-2">{goal.description}</td>
                  <td className="p-2">{goal.targetWeight} kg</td>
                  <td className="p-2">{goal.currentWeight} kg</td>
                  <td className="p-2">{goal.deadline}</td>
                  <td className="p-2">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusClass(
                        goal.status
                      )}`}
                    >
                      {goal.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-2 flex gap-2">
                    <button className="btn btn-sm" onClick={() => onEdit(goal)}>
                      Edit
                    </button>
                    <button
                      className="btn-outline btn-sm"
                      onClick={() => onDelete(goal.id)}
                    >
                      Delete
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// --- Goals Main Component ---
export default function Goals() {
  const token = localStorage.getItem("token");
  const BASE_URL = "http://localhost:8080/api/goals";

  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const emptyGoal = {
    description: "",
    targetWeight: "",
    currentWeight: "",
    deadline: new Date().toISOString().split("T")[0],
    status: "NOT_STARTED",
  };

  // Fetch goals
  const fetchGoals = async () => {
    try {
      const response = await axios.get(BASE_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGoals(response.data);
    } catch (error) {
      console.error("Error fetching goals:", error.response?.data || error.message);
      toast.error("Failed to fetch goals");
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  // Save goal (create or update)
  const saveGoal = async (payload, id) => {
    try {
      if (id) {
        await axios.patch(`${BASE_URL}/${id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Goal updated successfully");
      } else {
        await axios.post(BASE_URL, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Goal added successfully");
      }
      setShowForm(false);
      setEditingGoal(null);
      fetchGoals();
    } catch (err) {
      console.error("Save failed:", err.response?.data || err.message);
      toast.error("Failed to save goal");
    }
  };

  // Edit goal
  const editGoal = (goal) => {
    setEditingGoal(goal);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete goal
  const deleteGoal = (id) => {
    toast.info(
      <div>
        <p className="mb-2">Are you sure you want to delete this goal?</p>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await axios.delete(`${BASE_URL}/${id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                toast.dismiss();
                toast.success("Goal deleted successfully");
                fetchGoals();
              } catch (err) {
                console.error(err);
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

  return (
    <div className="p-6 space-y-6">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      {/* Animated Header */}
      <AnimatedHeader />
    
    <GeneratePlan/>
    <Chatbot/>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Goals</h1>
        <motion.button
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
          className="btn-outline"
          onClick={() => {
            setShowForm(!showForm);
            setEditingGoal(null);
          }}
        >
          {showForm ? "Close Form" : "Add Goal +"}
        </motion.button>
      </div>

      {/* Goal Form */}
      {showForm && (
        <GoalForm
          goalData={editingGoal || emptyGoal}
          onSave={saveGoal}
          onCancel={() => {
            setShowForm(false);
            setEditingGoal(null);
          }}
        />
      )}

      {/* Goal List */}
      <GoalList goals={goals} onEdit={editGoal} onDelete={deleteGoal} />
    </div>
  );
}
