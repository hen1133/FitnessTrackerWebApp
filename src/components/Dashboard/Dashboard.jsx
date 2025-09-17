// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import Card from "../Card";
import DashboardGoals from "../DashboardGoals/DashboardGoals";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import axios from "axios";
import Chatbot from "../Chatbot";
import GeneratePlan from "../GeneratePlane";
import AnalyzeMealImage from "../AnalyzeMealImage";

export default function Dashboard() {
  // ✅ Mock Data
  const workoutData = [
    { day: "Mon", calories: 200 },
    { day: "Tue", calories: 350 },
    { day: "Wed", calories: 180 },
    { day: "Thu", calories: 400 },
    { day: "Fri", calories: 300 },
    { day: "Sat", calories: 500 },
    { day: "Sun", calories: 250 },
  ];
  const latestWorkouts = [
    { date: "2025-09-01", name: "Running • 20 min", calories: 180 },
    { date: "2025-09-02", name: "Push Day • 45 min", calories: 360 },
  ];
  const latestGoals = [
    { desc: "Run 5km under 30min", progress: 60 },
    { desc: "Lose 3kg in 1 month", progress: 35 },
  ];

  // ✅ Activity States
  const [steps, setSteps] = useState(0);
  const [water, setWater] = useState(0);
  const [calories, setCalories] = useState(0);
  const [bpm, setBpm] = useState(0);

  // ✅ AI States
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState("");

  const [showPlanForm, setShowPlanForm] = useState(false);
  const [planResult, setPlanResult] = useState(null);
  const [planForm, setPlanForm] = useState({ weight: "", height: "", goal: "bulking", culture: "Egyptian" });

  // Animate counters
  useEffect(() => {
    let s = 0, w = 0, c = 0, h = 0;
    const interval = setInterval(() => {
      if (s < 8500) s += 200;
      if (w < 1.25) w += 0.05;
      if (c < 1200) c += 50;
      if (h < 72) h += 2;
      setSteps(Math.min(s, 8500));
      setWater(Math.min(w, 1.25));
      setCalories(Math.min(c, 1200));
      setBpm(Math.min(h, 72));
      if (s >= 8500 && w >= 1.25 && c >= 1200 && h >= 72) clearInterval(interval);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // ✅ Chatbot API
  // const sendMessage = async () => {
  //   if (!chatInput.trim()) return;
  //   const newMsg = { role: "user", text: chatInput };
  //   setChatHistory((prev) => [...prev, newMsg]);
  //   setChatInput("");

  //   try {
  //     const res = await axios.post("https://ahmedibrahim1.pythonanywhere.com/api/chatbot", {
  //       message: newMsg.text,
  //     });
  //     setChatHistory((prev) => [...prev, { role: "bot", text: res.data }]);
  //   } catch (err) {
  //     setChatHistory((prev) => [...prev, { role: "bot", text: { message: "Error: Could not reach chatbot." } }]);
  //   }
  // };

  // ✅ Plan Generator API
  // const generatePlan = async (e) => {
  //   e.preventDefault();
  //   try {
  //     const res = await axios.post("https://ahmedibrahim1.pythonanywhere.com/api/generate-plan", planForm);
  //     setPlanResult(res.data);
  //   } catch (err) {
  //     setPlanResult({ error: "Failed to generate plan" });
  //   }
  // };

  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 relative">
      {/* Workout Progress */}
      <Card title="Workout Progress">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={workoutData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="calories" stroke="#38BDF8" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Latest Workouts */}
      <Card title="Latest Workouts">
        <ul className="space-y-2">
          {latestWorkouts.map((w, i) => (
            <li key={i} className="flex justify-between items-center p-3 rounded-xl bg-skyBrand/10">
              <span>{w.date} – {w.name}</span>
              <span className="font-semibold">{w.calories} cal</span>
            </li>
          ))}
        </ul>
      </Card>

      <DashboardGoals />
         <GeneratePlan/>
      {/* Activity Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 col-span-full">
        {/* Steps */}
        <div className="card flex flex-col border-t-4 border-sky-500">
          <span className="text-lg font-semibold">🚶 Steps</span>
          <span className="text-3xl font-bold mt-2">{steps.toLocaleString()}</span>
          <span className="text-sm opacity-80">50% of your goal</span>
          <div className="w-full h-2 bg-black/10 dark:bg-white/20 rounded-full mt-3 overflow-hidden">
            <div className="h-2 bg-sky-500 rounded-full transition-all duration-700"
              style={{ width: `${(steps / 17000) * 100}%` }}></div>
          </div>
        </div>

        {/* Water */}
        <div className="card flex flex-col items-center justify-center border-t-4 border-cyan-500">
          <span className="text-lg font-semibold mb-2">💧 Water</span>
          <svg className="w-24 h-24">
            <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="8"
              className="opacity-30" fill="none" />
            <circle cx="50%" cy="50%" r="40%" stroke="#06b6d4" strokeWidth="8"
              fill="none" strokeDasharray="251"
              strokeDashoffset={251 - (water / 2) * 251}
              style={{ transition: "stroke-dashoffset 1s ease-out" }} />
            <text x="50%" y="55%" textAnchor="middle"
              className="text-xl font-bold fill-current">{water.toFixed(2)} L</text>
          </svg>
          <span className="text-sm mt-2 opacity-80">Daily Goal: 2L</span>
        </div>

        {/* Calories */}
        <div className="card flex flex-col items-center justify-center border-t-4 border-red-500">
          <span className="text-lg font-semibold mb-3">🔥 Calories</span>
          <svg className="w-28 h-16">
            <path d="M10,60 A40,40 0 0,1 118,60" stroke="currentColor" strokeWidth="8"
              fill="none" className="opacity-30" />
            <path d="M10,60 A40,40 0 0,1 118,60" stroke="#ef4444" strokeWidth="8"
              fill="none" strokeDasharray="200"
              strokeDashoffset={200 - (calories / 2000) * 200}
              style={{ transition: "stroke-dashoffset 1s ease-out" }} />
          </svg>
          <span className="text-sm mt-2 opacity-80">Today: Under</span>
        </div>

        {/* Heart Rate */}
        <div className="card flex flex-col border-t-4 border-indigo-500">
          <span className="text-lg font-semibold">❤️ Heart Rate</span>
          <span className="text-3xl font-bold mt-2">{bpm} bpm</span>
          <div className="mt-3">
            <svg viewBox="0 0 100 40" className="w-full h-12">
              <polyline fill="none" stroke="#0ea5e9" strokeWidth="3"
                points="0,30 20,10 40,30 60,15 80,30 100,20"
                strokeDasharray="200"
                strokeDashoffset={200 - (bpm / 72) * 200}
                style={{ transition: "stroke-dashoffset 1.5s ease-in-out" }} />
            </svg>
          </div>
        </div>
      </div>
<Chatbot/>
      {/* <AnalyzeMealImage/> */}
    </div>
  );
}
