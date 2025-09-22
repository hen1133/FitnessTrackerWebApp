import React, { useEffect, useState } from "react";
import Card from "../Card";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";

// --- ProgressCard Component with Circle Counter ---
function ProgressCard({ title, count }) {
  const getColors = (title) => {
    switch (title) {
      case "PENDING":
        return "border-yellow-500 text-yellow-500 dark:text-yellow-400";
      case "SYNCED":
        return "border-green-500 text-green-500 dark:text-green-400";
      default:
        return "border-gray-500 text-gray-500 dark:text-gray-400";
    }
  };

  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (latest) => Math.round(latest));

  useEffect(() => {
    const controls = animate(motionValue, count, { duration: 1.2 });
    return controls.stop;
  }, [count, motionValue]);

  return (
    <motion.div
      className="flex-1 text-center flex flex-col justify-center items-center min-w-[120px]"
      whileHover={{ scale: 1.05 }}
    >
      <motion.div
        className={`w-20 h-20 flex items-center justify-center rounded-full border-4 font-bold text-2xl ${getColors(
          title
        )}`}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.6, type: "spring" }}
      >
        <motion.span>{rounded}</motion.span>
      </motion.div>
      <h3 className={`mt-2 font-semibold ${getColors(title)}`}>{title}</h3>
    </motion.div>
  );
}

export default function WorkoutLogs() {
  const [logs, setLogs] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [form, setForm] = useState({
    workoutId: "",
    date: "",
    syncStatus: "PENDING",
  });
  const [editingLog, setEditingLog] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const API_URL = "http://localhost:8080";
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchWorkouts();
  }, []);

  useEffect(() => {
    if (workouts.length > 0) fetchLogs();
  }, [workouts]);

  async function fetchWorkouts() {
    try {
      const res = await axios.get(`${API_URL}/api/workouts?sort=name`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkouts(res.data);
    } catch {
      toast.error("Failed to load workouts");
    }
  }

  async function fetchLogs() {
    try {
      const res = await axios.get(`${API_URL}/workout-logs/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const logsWithNames = res.data.map((log) => {
        const workout = workouts.find((w) => w.id === log.workoutId);
        return { ...log, workoutName: workout ? workout.name : "Workout" };
      });
      setLogs(logsWithNames);
    } catch {
      toast.error("Failed to load workout logs");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...form };

    try {
      if (editingLog) {
        await axios.patch(
          `${API_URL}/workout-logs/${editingLog.logId}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Workout log updated");
        setEditingLog(null);
      } else {
        await axios.post(`${API_URL}/workout-logs`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Workout log created");
      }
      setForm({ workoutId: "", date: "", syncStatus: "PENDING" });
      setShowForm(false);
      fetchLogs();
    } catch {
      toast.error("Failed to save log");
    }
  }

  function handleEdit(log) {
    setEditingLog(log);
    setForm({
      workoutId: log.workoutId,
      date: log.date.split("T")[0],
      syncStatus: log.syncStatus,
    });
    setShowForm(true);
  }

  function confirmDelete(log) {
    toast.info(
      <div>
        <p className="mb-2">Delete workout log for "{log.workoutName}"?</p>
        <div className="flex gap-2 flex-wrap">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await axios.delete(`${API_URL}/workout-logs/${log.logId}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                toast.success("Workout log deleted");
                fetchLogs();
              } catch {
                toast.error("Failed to delete log");
              } finally {
                toast.dismiss();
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
  }

  const statusCounts = logs.reduce((acc, log) => {
    acc[log.syncStatus] = (acc[log.syncStatus] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-5">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Status Counters */}
      <div className="flex flex-wrap gap-6 justify-center">
        <ProgressCard title="PENDING" count={statusCounts.PENDING || 0} />
        <ProgressCard title="SYNCED" count={statusCounts.SYNCED || 0} />
      </div>

      {/* Add Log Button */}
      {!showForm && (
        <button
          className="btn px-4 py-1 text-sm dark:btn-outline w-max mb-4"
          onClick={() => {
            setShowForm(true);
            setEditingLog(null);
          }}
        >
          + Add Workout Log
        </button>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <Card title={editingLog ? "Edit Workout Log" : "Add Workout Log"}>
            <form
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              onSubmit={handleSubmit}
            >
              <div className="col-span-1 sm:col-span-2">
                <label className="label">Workout</label>
                <select
                  className="input-select w-full"
                  value={form.workoutId}
                  onChange={(e) =>
                    setForm({ ...form, workoutId: e.target.value })
                  }
                  required
                >
                  <option value="" className="input-option">
                    Select Workout
                  </option>
                  {workouts.map((w) => (
                    <option key={w.id} value={w.id} className="input-option">
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Date</label>
                <input
                  className="input w-full"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Sync Status</label>
                <select
                  className="input-select w-full"
                  value={form.syncStatus}
                  onChange={(e) =>
                    setForm({ ...form, syncStatus: e.target.value })
                  }
                >
                  <option value="PENDING" className="input-option">
                    PENDING
                  </option>
                  <option value="SYNCED" className="input-option">
                    SYNCED
                  </option>
                </select>
              </div>

              <div className="col-span-1 sm:col-span-2 flex flex-wrap gap-2">
                <button className="btn mt-2">
                  {editingLog ? "Update Log" : "Add Log"}
                </button>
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

      {/* Logs List */}
      <Card title="Workout Logs">
        <ul className="space-y-2">
          <AnimatePresence>
            {logs.length === 0 && <p>No workout logs yet.</p>}
            {logs.map((log) => (
              <motion.li
                key={log.logId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                layout
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-xl 
                  bg-skyBrand/10 dark:bg-skyBrand/20 
                  text-black dark:text-slate-100 
                  transition-colors duration-300"
              >
                <div className="text-sm sm:text-base">
                  <strong>{log.workoutName}</strong> •{" "}
                  {log.date.split("T")[0]} • {log.syncStatus}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button className="btn-outline" onClick={() => handleEdit(log)}>
                    Edit
                  </button>
                  <button
                    className="btn text-white"
                    onClick={() => confirmDelete(log)}
                  >
                    Delete
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Card>
    </div>
  );
}
