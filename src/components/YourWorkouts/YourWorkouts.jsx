// src/pages/FitnessDashboard.jsx
import React, { useState } from "react";
import Workouts from "../Workouts/Workouts";
import Exercises from "../Exercises/Exercises";
import WorkoutExercises from "../WorkoutExercises/WorkoutExercises";
import WorkoutLogs from "../WorkoutLogs/WorkoutLogs";
import Chatbot from "../Chatbot";
import GeneratePlan from "../GeneratePlane";
export default function YourWorkouts() {
  const [activeTab, setActiveTab] = useState("workouts");
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);

  const renderTab = () => {
    switch (activeTab) {
      case "workouts":
        return (
          <Workouts
            onSelectWorkout={(id) => {
              setSelectedWorkoutId(id);
              setActiveTab("workoutExercises");
            }}
          />
        );
      case "exercises":
        return <Exercises />;
      case "workoutExercises":
        if (!selectedWorkoutId) return <p>Please select a workout first.</p>;
        return <WorkoutExercises workoutId={selectedWorkoutId} />;
      case "logs":
        return <WorkoutLogs />;
      default:
        return null;
    }
  };

  const tabs = [
    { id: "workouts", label: "Workouts" },
    { id: "exercises", label: "Exercises" },
    // { id: "workoutExercises", label: "Workout Exercises" },
    { id: "logs", label: "Logs" },
  ];

  return (
    <div className="p-5">
      
      <GeneratePlan/>
      <Chatbot/>
      {/* Tabs */}
      <div className="flex justify-center gap-4 mb-5 border-b border-gray-300 dark:border-gray-600">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`px-4 py-2 font-semibold rounded-t-xl transition-colors
              ${
                activeTab === tab.id
                  ? "border-b-4 dark:border-blue-300 border-y-blue-900 text-blue-900 dark:text-white"
                  : "text-gray-600 dark:text-gray-300 hover:text-blue-900 dark:hover:text-blue-400"
              }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Tab Content */}
      <div>{renderTab()}</div>
    </div>
  );
}
