// --- SummaryDashboard Component ---
import { motion } from "framer-motion";
import { FaWeight, FaRulerVertical, FaHeartbeat } from "react-icons/fa";

function HealthSummary({ metrics }) {
  if (metrics.length === 0) return null;

  // Pick the latest metric by date
  const latest = metrics.reduce((latest, curr) => {
    return new Date(curr.date) > new Date(latest.date) ? curr : latest;
  }, metrics[0]);

  // For weight change, find the previous latest by date
  const previousMetrics = metrics
    .filter((m) => m.date !== latest.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const previous = previousMetrics.length > 0 ? previousMetrics[0].weight : null;

  const bmi = (latest.weight / ((latest.height / 100) ** 2)).toFixed(1);
  const weightChange =
    previous !== null ? (latest.weight - previous).toFixed(1) : "—";

  const bmiStatus =
    bmi < 18.5
      ? { text: "Underweight", color: "text-yellow-500" }
      : bmi < 25
      ? { text: "Healthy", color: "text-green-500" }
      : { text: "Overweight", color: "text-red-500" };

  const summaryCards = [
    {
      title: "Latest Weight",
      value: `${latest.weight} kg`,
      icon: <FaWeight className="text-3xl text-primaryDark dark:text-skyBrand" />,
      bg: "bg-white dark:bg-white/10",
    },
    {
      title: "Height",
      value: `${latest.height} cm`,
      icon: <FaRulerVertical className="text-3xl text-primaryDark dark:text-skyBrand" />,
      bg: "bg-white dark:bg-white/10",
    },
    {
      title: "BMI",
      value: `${bmi} (${bmiStatus.text})`,
      icon: <FaHeartbeat className="text-3xl text-primaryDark dark:text-skyBrand" />,
      color: bmiStatus.color,
      bg: "bg-white dark:bg-white/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {summaryCards.map((card, i) => (
        <motion.div
          key={i}
          whileHover={{ scale: 1.05 }}
          className={`${card.bg} shadow-soft rounded-2xl flex items-center gap-4 p-4`}
        >
          <div>{card.icon}</div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-300">{card.title}</p>
            <p className={`text-xl font-bold ${card.color || "text-black dark:text-white"}`}>
              {card.value}
            </p>
          </div>
        </motion.div>
      ))}

      <motion.div
        whileHover={{ scale: 1.05 }}
        className="p-4 bg-gradient-to-r from-skyBrand to-blue-600 dark:from-skyBrand dark:to-blue-400 text-white shadow-soft rounded-2xl flex flex-col justify-center"
      >
        <p className="text-sm">Weight Change</p>
        <p className="text-xl font-bold">
          {weightChange !== "—" ? `${weightChange} kg` : "First record"}
        </p>
      </motion.div>
    </div>
  );
}

export default HealthSummary;
