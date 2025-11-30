import React, { useEffect, useState } from "react";
import { getPredictionHistoryByPatientId } from "../utils/predictionHistoryDoctor";
import { Link } from "react-router-dom";

const comparisonFields = [
  { key: "Glucose", label: "Glucose", increase: "📈 Higher risk detected", decrease: "📉 Good, glucose under control", note: "⚠️" },
  { key: "BloodPressure", label: "Blood Pressure", increase: "📈 Risk of hypertension", decrease: "📉 Normal or improved", note: "🧠" },
  { key: "Insulin", label: "Insulin", increase: "📈 Possible insulin resistance", decrease: "📉 Possibly under control", note: "💉" },
  { key: "BMI", label: "BMI", increase: "📈 Higher diabetes risk", decrease: "📉 Weight loss is a good sign", note: "🏃" },
];

const FigureComparisonDoctor = () => {
  const [patientId, setPatientId] = useState("");
  const [currentData, setCurrentData] = useState(null);
  const [previousData, setPreviousData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // Reset previous states when ID changes
    setCurrentData(null);
    setPreviousData(null);
    setError("");
  }, [patientId]);

  const handleCompare = () => {
    const history = getPredictionHistoryByPatientId(patientId.trim());

    if (!history || history.length < 2) {
      setError("Not enough prediction history available for comparison.");
      return;
    }

    const last = history[history.length - 1].input;
    const secondLast = history[history.length - 2].input;

    setCurrentData(last);
    setPreviousData(secondLast);
    setError("");
  };

  const getComparisonRows = () => {
    if (!currentData || !previousData) return [];

    return comparisonFields.map(field => {
      const prev = parseFloat(previousData[field.key]);
      const curr = parseFloat(currentData[field.key]);
      if (isNaN(prev) || isNaN(curr)) return null;

      let trend = "⚖️ No Change";
      let meaning = "No significant change";
      if (curr > prev) {
        trend = "📈 Increased";
        meaning = field.increase;
      } else if (curr < prev) {
        trend = "📉 Decreased";
        meaning = field.decrease;
      }

      return {
        name: field.label,
        trend,
        meaning,
        note: field.note,
      };
    }).filter(Boolean);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Navigation */}
      <nav className="w-full bg-white shadow-md py-4 fixed top-0 left-0 z-10">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600">Diabetes Predictor</Link>
          <div className="flex gap-6">
            <Link to="/historyDoctor" className="text-blue-700 hover:underline">🔙 Patient History</Link>
          </div>
        </div>
      </nav>

      {/* Content */}
      <h1 className="text-2xl font-bold text-purple-700 mb-6 mt-24">
        🧾 Compare Health Indicators Between Two Latest Predictions
      </h1>

      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Enter Patient ID..."
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          className="border p-2 rounded w-full"
        />
        <button
          onClick={handleCompare}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          🔍 Compare
        </button>
      </div>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      {!currentData || !previousData ? (
        !error && <p className="text-gray-600">Enter a valid Patient ID to compare predictions.</p>
      ) : (
        <table className="w-full table-auto border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Indicator</th>
              <th className="border p-2">Change</th>
              <th className="border p-2">Meaning</th>
              <th className="border p-2">Icon</th>
            </tr>
          </thead>
          <tbody>
            {getComparisonRows().map((row, idx) => (
              <tr key={idx}>
                <td className="border p-2">{row.name}</td>
                <td className="border p-2">{row.trend}</td>
                <td className="border p-2">{row.meaning}</td>
                <td className="border p-2">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FigureComparisonDoctor;
