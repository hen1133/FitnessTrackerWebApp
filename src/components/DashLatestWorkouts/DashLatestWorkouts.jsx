// src/DashboardLatestWorkouts/DashboardLatestWorkouts.jsx
import React, { useEffect, useState } from "react";
import Card from "../Card";
import axios from "axios";

export default function DashboardLatestWorkouts() {
  const API_URL = "http://localhost:8080/api";
  const token = localStorage.getItem("token");
  const [latestWorkouts, setLatestWorkouts] = useState([]);

  useEffect(() => {
    fetchLatestWorkouts();
  }, []);

  async function fetchLatestWorkouts() {
    try {
      const res = await axios.get(`${API_URL}/workouts?sort=name`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // take only last 4 workouts
      const latest = res.data.slice(0, 4).map((w) => ({
        name: w.name,
      }));
      setLatestWorkouts(latest);
    } catch (err) {
      console.error("Error fetching latest workouts:", err);
      setLatestWorkouts([]);
    }
  }

  return (
    <Card title="Latest Workouts">
      {latestWorkouts.length > 0 ? (
        <ul className="space-y-2">
          {latestWorkouts.map((w, i) => (
            <li
              key={i}
              className="flex justify-between items-center p-3 rounded-xl bg-skyBrand/10"
            >
              <span>{w.name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500 text-sm">No recent workouts found</p>
      )}
    </Card>
  );
}
