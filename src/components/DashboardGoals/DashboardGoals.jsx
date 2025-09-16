import React, { useEffect, useState } from "react";
import axios from "axios";
import Card from "../Card";

export default function DashboardGoals() {
  const token = localStorage.getItem("token");
  const BASE_URL = "http://localhost:8080/api/goals";
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const res = await axios.get(BASE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setGoals(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchGoals();
  }, []);

  const getProgress = (status) => {
    switch (status) {
      case "NOT_STARTED":
        return 0;
      case "IN_PROGRESS":
        return 50;
      case "ACHIEVED":
        return 100;
      case "ABANDONED":
        return 100;
      default:
        return 0;
    }
  };

  const getColor = (status) => {
    switch (status) {
      case "NOT_STARTED":
        return "bg-gray-400";
      case "IN_PROGRESS":
        return "bg-blue-400 dark:bg-blue-600";
      case "ACHIEVED":
        return "bg-green-400 dark:bg-green-600";
      case "ABANDONED":
        return "bg-red-400 dark:bg-red-600";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <Card title="Your Goals">
      <div className="space-y-3">
        {goals.length === 0 && (
          <p className="text-center dark:text-slate-100">No goals found</p>
        )}
        {goals.map((g) => {
          const progress = getProgress(g.status);
          const colorClass = getColor(g.status);
          return (
            <div key={g.id} className="p-3 rounded-xl bg-skyBrand/10">
              <div className="flex justify-between mb-1">
                <span>{g.description}</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/10 overflow-hidden">
                <div
                  className={`h-2 ${colorClass} transition-all duration-700`}
                  style={{ width: progress + "%" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
