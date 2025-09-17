import React, { useEffect, useState } from "react";
import Card from "../Card";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function WorkoutLogs() {
  const [logs, setLogs] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [form, setForm] = useState({
    workoutId: "",
    date: "",
    syncStatus: "PENDING",
  });
  const [editingLog, setEditingLog] = useState(null);

  const API_URL = "http://localhost:8080";
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchWorkouts(); // fetch workouts first
  }, []);

  useEffect(() => {
    if (workouts.length > 0) fetchLogs(); // then fetch logs
  }, [workouts]);

  // Fetch available workouts
  async function fetchWorkouts() {
    try {
      const res = await axios.get(`${API_URL}/api/workouts?sort=name`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setWorkouts(res.data);
    } catch (err) {
      console.error("Error fetching workouts:", err);
      toast.error("Failed to load workouts");
    }
  }

  // Fetch all user logs and attach workout names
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
    } catch (err) {
      console.error("Error fetching logs:", err);
      toast.error("Failed to load workout logs");
    }
  }

  // Handle create/update log
  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { workoutId: form.workoutId, date: form.date, syncStatus: form.syncStatus };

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
      fetchLogs();
    } catch (err) {
      console.error("Error saving log:", err);
      toast.error("Failed to save log");
    }
  }

  // Prepare form for editing
  function handleEdit(log) {
    setEditingLog(log);
    setForm({
      workoutId: log.workoutId,
      date: log.date.split("T")[0], // format yyyy-mm-dd
      syncStatus: log.syncStatus,
    });
  }

  // Delete a workout log
  async function handleDelete(logId) {
    try {
      await axios.delete(`${API_URL}/workout-logs/${logId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Workout log deleted");
      fetchLogs();
    } catch (err) {
      console.error("Error deleting log:", err);
      toast.error("Failed to delete log");
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Add / Edit Workout Log Form */}
      <Card title={editingLog ? "Edit Workout Log" : "Add Workout Log"}>
        <form className="grid grid-cols-2 gap-3" onSubmit={handleSubmit}>
          <div className="col-span-2">
            <label className="label">Workout</label>
            <select
              className="input"
              value={form.workoutId}
              onChange={(e) => setForm({ ...form, workoutId: e.target.value })}
              required
            >
              <option value="">Select Workout</option>
              {workouts.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Date</label>
            <input
              className="input"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="label">Sync Status</label>
            <select
              className="input"
              value={form.syncStatus}
              onChange={(e) => setForm({ ...form, syncStatus: e.target.value })}
            >
              <option value="PENDING">PENDING</option>
              <option value="SYNCED">SYNCED</option>
            </select>
          </div>

          <button className="btn col-span-2">
            {editingLog ? "Update Log" : "Add Log"}
          </button>
        </form>
      </Card>

      {/* List of Workout Logs */}
      <Card title="Workout Logs">
        <ul className="space-y-2">
          {logs.length === 0 && <p>No workout logs yet.</p>}
          {logs.map((log) => (
            <li
              key={log.logId || log.id}
              className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-white/10"
            >
              <div>
                <strong>{log.workoutName}</strong> • {log.date.split("T")[0]} • {log.syncStatus}
              </div>
              <div className="flex gap-2">
                <button className="btn-outline" onClick={() => handleEdit(log)}>
                  Edit
                </button>
                <button className="btn" onClick={() => handleDelete(log.logId || log.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
