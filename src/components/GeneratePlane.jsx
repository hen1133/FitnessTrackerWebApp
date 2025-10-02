import React, { useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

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
        { headers: { "Content-Type": "application/json" } }
      );
      setPlan(res.data);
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

      {/* Modal with Smooth Animation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/30 flex justify-center items-start pt-20 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="card w-[85%] max-w-lg p-6 flex flex-col space-y-4 max-h-[85vh] overflow-y-auto bg-white dark:bg-primaryDark rounded-2xl shadow-lg"
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-xl">Generate Plan</h3>
                <button
                  className="text-black dark:text-white font-bold"
                  onClick={toggleModal}
                >
                  ✖
                </button>
              </div>

              {/* Form */}
              <div className="space-y-3">
                <input
                  className="input w-full p-2 border rounded-md"
                  type="number"
                  name="weight"
                  placeholder="Weight (kg)"
                  value={form.weight}
                  onChange={handleChange}
                />
                <input
                  className="input w-full p-2 border rounded-md"
                  type="number"
                  name="height"
                  placeholder="Height (cm)"
                  value={form.height}
                  onChange={handleChange}
                />
                <input
                  className="input w-full p-2 border rounded-md"
                  type="text"
                  name="goal"
                  placeholder="Goal (e.g., bulking)"
                  value={form.goal}
                  onChange={handleChange}
                />
                <input
                  className="input w-full p-2 border rounded-md"
                  type="text"
                  name="culture"
                  placeholder="Culture (e.g., Egyptian)"
                  value={form.culture}
                  onChange={handleChange}
                />
              </div>

              <button
                className="btn dark:btn-outline text-white  hover:opacity-90 transition"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? "Generating..." : "Generate"}
              </button>

              {/* Loader */}
              {loading && (
                <div className="flex justify-center items-center mt-4">
                  <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-primaryDark dark:border-gray-50"></div>
                </div>
              )}

              {/* Plan Output */}
              {plan && !plan.error && !loading && (
                <div className="mt-4 space-y-6">
                  {Object.keys(plan.nutrition || {}).map((day, idx) => (
                    <div
                      key={idx}
                      className="card border rounded-lg p-4 shadow-sm "
                    >
                      <h4 className="font-bold text-lg text-center mb-2 capitalize">
                        {day}
                      </h4>

                      {/* Nutrition */}
                      <h5 className="font-semibold mb-1">🍴 Nutrition</h5>
                      <ul className="list-disc list-inside mb-3">
                        {plan.nutrition[day].map((meal, i) => (
                          <li key={i}>
                            <span className="capitalize">{meal.meal}</span>:{" "}
                            {meal.food}
                          </li>
                        ))}
                      </ul>

                      {/* Workout */}
                      <h5 className="font-semibold mb-1">🏋️ Workout</h5>
                      <ul className="list-disc list-inside">
                        {plan.workout?.[day]?.map((ex, i) =>
                          ex.exercise === "rest" ? (
                            <li key={i}>Rest</li>
                          ) : (
                            <li key={i}>
                              {ex.exercise}: {ex.sets} sets × {ex.reps} reps
                            </li>
                          )
                        ) || (
                          <li className="text-sm text-gray-500">
                            No workout found
                          </li>
                        )}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {/* Error */}
              {plan?.error && (
                <div className="text-red-500 font-bold">{plan.error}</div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
