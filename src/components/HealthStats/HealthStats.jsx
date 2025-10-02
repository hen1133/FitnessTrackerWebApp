import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Card from "../Card";
import HealthSummary from "../HealthSummary/HealthSummary";
import GeneratePlan from "../GeneratePlane";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import Chatbot from "../Chatbot";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// --- MetricForm Component ---
function MetricForm({ metricData, onSave, onCancel }) {
  const topFields = ["weight", "height"];
  const measurementFields = [
    "chest",
    "waist",
    "hips",
    "neck",
    "biceps",
    "thighs",
    "calves",
  ];

  const [metrics, setMetrics] = useState(metricData);
  const [bmi, setBmi] = useState("—");
  const [showMeasurements, setShowMeasurements] = useState(true);

  useEffect(() => {
    const { weight, height } = metrics;
    if (weight && height) {
      const heightM = parseFloat(height) / 100;
      setBmi((parseFloat(weight) / (heightM * heightM)).toFixed(1));
    } else {
      setBmi("—");
    }
  }, [metrics.weight, metrics.height]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name in metrics.bodyMeasurements) {
      setMetrics({
        ...metrics,
        bodyMeasurements: { ...metrics.bodyMeasurements, [name]: value },
      });
    } else {
      setMetrics({ ...metrics, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        weight: parseFloat(metrics.weight),
        height: parseFloat(metrics.height),
        bmi: parseFloat(bmi) || 0,
        bodyMeasurements: Object.fromEntries(
          Object.entries(metrics.bodyMeasurements).map(([k, v]) => [
            k,
            parseFloat(v),
          ])
        ),
        date: metrics.date,
      };
      await onSave(payload, metrics.id);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save metric");
    }
  };

  const bmiColor =
    bmi === "—"
      ? "bg-gray-300"
      : bmi < 18.5
      ? "bg-yellow-400"
      : bmi < 25
      ? "bg-green-500"
      : "bg-red-500";

  return (
    <Card title={metrics.id ? "Edit Metric" : "Add Metric"}>
      <form className="grid grid-cols-2 gap-4" onSubmit={handleSubmit}>
        {topFields.map((key) => (
          <div key={key}>
            <label className="label">
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </label>
            <input
              className="input hover:scale-105 transform transition-all duration-200"
              type="number"
              step="0.1"
              min="0"
              name={key}
              value={metrics[key]}
              onChange={handleChange}
              required
            />
          </div>
        ))}

        <div className="col-span-2">
          <label className="label">BMI (auto)</label>
          <input className="input" type="text" disabled value={bmi} />
          <div className="w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700 mt-1">
            <div
              className={`h-4 rounded-full ${bmiColor} transition-all duration-500`}
              style={{
                width: bmi && bmi !== "—" ? `${Math.min(bmi * 4, 100)}%` : "0%",
              }}
            ></div>
          </div>
        </div>

        {showMeasurements &&
          measurementFields.map((key) => (
            <div key={key}>
              <label className="label">
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
              <input
                className="input hover:scale-105 transform transition-all duration-200"
                type="number"
                step="0.1"
                min="0"
                name={key}
                value={metrics.bodyMeasurements[key]}
                onChange={handleChange}
              />
            </div>
          ))}

        <div className="col-span-2 flex gap-2">
          <button
            className="btn hover:scale-105 transition-transform duration-200"
            type="submit"
          >
            {metrics.id ? "Update Metric" : "Save Metric"}
          </button>
          <button
            type="button"
            className="btn-outline hover:scale-105 transition-transform duration-200"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}

// --- MetricList Component ---
function MetricList({ userMetrics, onEdit, onDelete }) {
  return (
    <Card title="Your Metrics">
      <div className="overflow-x-auto max-h-96">
        <table className="w-full min-w-[600px] border-collapse text-sm">
          <thead>
            <tr className="border-b dark:border-white/10 hover:bg-beige/50 dark:hover:bg-white/10 transition-all">
              <th className="text-left p-2 dark:text-slate-100">Date</th>
              <th className="text-left p-2 dark:text-slate-100">Weight</th>
              <th className="text-left p-2 dark:text-slate-100">Height</th>
              <th className="text-left p-2 dark:text-slate-100">BMI</th>
              <th className="text-left p-2 dark:text-slate-100">Actions</th>
            </tr>
          </thead>
          <tbody>
            {userMetrics.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-4 dark:text-slate-100"
                >
                  No metrics found
                </td>
              </tr>
            )}
            {userMetrics.map((metric) => {
              const bmi = (
                metric.weight /
                (metric.height / 100) ** 2
              ).toFixed(1);
              const bmiColor =
                bmi < 18.5
                  ? "text-yellow-500"
                  : bmi < 25
                  ? "text-green-500"
                  : "text-red-500";
              return (
                <tr
                  key={metric.id}
                  className="hover:bg-beige/30 dark:hover:bg-white/20 transition-all duration-300 animate-fadeIn"
                >
                  <td className="p-2">{metric.date}</td>
                  <td className="p-2">{metric.weight} kg</td>
                  <td className="p-2">{metric.height} cm</td>
                  <td className={`p-2 font-semibold ${bmiColor}`}>{bmi}</td>
                  <td className="p-2 flex gap-2">
                    <button
                      className="btn btn-sm hover:scale-105 transition-transform duration-200"
                      onClick={() => onEdit(metric)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn-outline btn-sm hover:scale-105 transition-transform duration-200"
                      onClick={() => onDelete(metric.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// --- HealthStats Main Component ---
export default function HealthStats() {
  const token = localStorage.getItem("token");
  const BASE_URL = "http://localhost:8080/health-metrics/user";

  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingMetric, setEditingMetric] = useState(null);

  const emptyMetric = {
    weight: "",
    height: "",
    date: new Date().toISOString().split("T")[0],
    bodyMeasurements: {
      chest: "",
      waist: "",
      hips: "",
      neck: "",
      biceps: "",
      thighs: "",
      calves: "",
    },
  };

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await axios.get(BASE_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMetrics(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const saveMetric = async (payload, id) => {
    try {
      if (id) {
        await axios.patch(`http://localhost:8080/health-metrics/${id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Metric updated successfully");
      } else {
        await axios.post("http://localhost:8080/health-metrics", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        toast.success("Metric added successfully");
      }
      setShowForm(false);
      setEditingMetric(null);
      fetchMetrics();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save metric");
    }
  };

  const editMetric = (metric) => {
    setEditingMetric(metric);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteMetric = (id) => {
    toast.info(
      <div>
        <p className="mb-2">Are you sure you want to delete this metric?</p>
        <div className="flex gap-2">
          <button
            className="px-3 py-1 bg-red-500 text-white rounded"
            onClick={async () => {
              try {
                await axios.delete(`http://localhost:8080/health-metrics/${id}`, {
                  headers: { Authorization: `Bearer ${token}` },
                });
                toast.dismiss();
                toast.success("Metric deleted successfully");
                fetchMetrics();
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

  // Different sorting for table vs charts
  const sortedMetricsTable = [...metrics].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  const sortedMetricsCharts = [...metrics].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  return (
    <div className="p-6 space-y-6">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      <GeneratePlan />
      <Chatbot />

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Health Metrics</h1>
        <button
          className="btn-outline hover:scale-105 transition-transform duration-200"
          onClick={() => {
            setShowForm(!showForm);
            setEditingMetric(null);
          }}
        >
          {showForm ? "Close Form" : "Add Metric +"}
        </button>
      </div>

      <HealthSummary metrics={sortedMetricsTable} />

      {showForm && (
        <MetricForm
          metricData={editingMetric || emptyMetric}
          onSave={saveMetric}
          onCancel={() => {
            setShowForm(false);
            setEditingMetric(null);
          }}
        />
      )}

      {sortedMetricsCharts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Weight Chart */}
          <Card title="Weight Trend">
            <Line
              data={{
                labels: sortedMetricsCharts.map((m) => m.date),
                datasets: [
                  {
                    label: "Weight (kg)",
                    data: sortedMetricsCharts.map((m) => m.weight),
                    borderColor: "rgb(37, 99, 235)",
                    backgroundColor: "rgba(37, 99, 235, 0.2)",
                    tension: 0.3,
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
              }}
            />
          </Card>

          {/* BMI Chart */}
          <Card title="BMI Trend">
            <Line
              data={{
                labels: sortedMetricsCharts.map((m) => m.date),
                datasets: [
                  {
                    label: "BMI",
                    data: sortedMetricsCharts.map((m) =>
                      (m.weight / (m.height / 100) ** 2).toFixed(1)
                    ),
                    borderColor: "rgb(239, 68, 68)",
                    backgroundColor: "rgba(239, 68, 68, 0.2)",
                    tension: 0.3,
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
              }}
            />
          </Card>
        </div>
      )}

      <MetricList
        userMetrics={sortedMetricsTable}
        onEdit={editMetric}
        onDelete={deleteMetric}
      />
    </div>
  );
}
