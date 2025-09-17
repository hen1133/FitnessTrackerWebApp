// src/components/GeneratePlan.jsx
import React, { useState } from "react";
import axios from "axios";

export default function GeneratePlan() {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    weight: "",
    height: "",
    goal: "",
    culture: "",
  });
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggleModal = () => setIsOpen(!isOpen);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const { weight, height, goal, culture } = form;
    if (!weight || !height || !goal || !culture) return;

    setLoading(true);
    setPlan(null);
    try {
      const res = await axios.post(
        "https://ahmedibrahim1.pythonanywhere.com/api/generate-plan",
        { weight: +weight, height: +height, goal, culture },
        {
          headers: {
            "Content-Type": "application/json",
           
          },
        }
      );
      setPlan(res.data.plan);
    } catch (err) {
      console.error(err);
      setPlan({ error: "Failed to generate plan" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-5 z-50 flex flex-col items-end gap-3">
      {/* Floating Generate Plan Icon */}
      {!isOpen && (
        <button
          onClick={toggleModal}
          className="w-16 h-16 rounded-full bg-primaryDark text-white dark:bg-cyan-500 shadow-lg flex items-center justify-center hover:scale-105 transition"
          title="Generate Your Plan"
        >
          🥗
        </button>
      )}

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/30 flex justify-center items-start pt-24 z-50">
          <div className="card w-96 p-5 flex flex-col space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Generate Plan</h3>
              <button
                className="text-black dark:text-white font-bold"
                onClick={toggleModal}
              >
                ✖
              </button>
            </div>

            {/* Form */}
            <input
              className="input"
              type="number"
              name="weight"
              placeholder="Weight (kg)"
              value={form.weight}
              onChange={handleChange}
            />
            <input
              className="input"
              type="number"
              name="height"
              placeholder="Height (cm)"
              value={form.height}
              onChange={handleChange}
            />
            <input
              className="input"
              type="text"
              name="goal"
              placeholder="Goal (e.g., bulking)"
              value={form.goal}
              onChange={handleChange}
            />
            <input
              className="input"
              type="text"
              name="culture"
              placeholder="Culture (e.g., Egyptian)"
              value={form.culture}
              onChange={handleChange}
            />

            <button className="btn" onClick={handleSubmit} disabled={loading}>
              {loading ? "Generating..." : "Generate"}
            </button>

            {/* Loader */}
            {loading && (
              <div className="flex justify-center items-center mt-4">
                <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-primaryDark"></div>
              </div>
            )}

            {/* Plan Output */}
            {plan && !plan.error && !loading && (
              <div className="mt-2 space-y-3">
                <h4 className="font-bold text-center">Nutrition Plan</h4>
                {plan.nutritionPlan?.length > 0 ? (
                  plan.nutritionPlan.map((dayPlan, idx) => (
                    <div key={idx} className="border p-2 rounded-md">
                      <strong>{dayPlan.day}</strong>
                      <ul className="list-disc list-inside">
                        {dayPlan.meals?.map((meal, i) => (
                          <li key={i}>
                            {meal.meal}: {meal.food}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    No nutrition plan available.
                  </p>
                )}

                <h4 className="font-bold text-center mt-3">Workout Plan</h4>
                {plan.workoutPlan?.length > 0 ? (
                  plan.workoutPlan.map((dayPlan, idx) => (
                    <div key={idx} className="border p-2 rounded-md">
                      <strong>{dayPlan.day}</strong>
                      <ul className="list-disc list-inside">
                        {Array.isArray(dayPlan.exercises)
                          ? dayPlan.exercises.map((ex, i) =>
                              typeof ex === "string" ? (
                                <li key={i}>{ex}</li>
                              ) : (
                                <li key={i}>
                                  {ex.name}: {ex.sets} sets x {ex.reps} reps
                                </li>
                              )
                            )
                          : null}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">
                    No workout plan available.
                  </p>
                )}
              </div>
            )}

            {/* Error */}
            {plan?.error && (
              <div className="text-red-500 font-bold">{plan.error}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
