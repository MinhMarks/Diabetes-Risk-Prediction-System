import React, { useEffect, useState } from "react";
import { getLastPrediction } from "../utils/predictionHistory";
import { getOrCreateUserId } from "../utils/UserId.js";
import { Link } from "react-router-dom";

// Fields to compare between two predictions
const comparisonFields = [
  { key: "Glucose", label: "Glucose", increase: "📈 Higher risk detected", decrease: "📉 Good, glucose under control", note: "⚠️" },
  { key: "BloodPressure", label: "Blood Pressure", increase: "📈 Risk of hypertension", decrease: "📉 Normal or improved", note: "🧠" },
  { key: "Insulin", label: "Insulin", increase: "📈 Possible insulin resistance", decrease: "📉 Possibly under control", note: "💉" },
  { key: "BMI", label: "BMI", increase: "📈 Higher diabetes risk", decrease: "📉 Weight loss is a good sign", note: "🏃" },
];

const FigureComparison = () => {
  const [currentData, setCurrentData] = useState(null);
  const [previousData, setPreviousData] = useState(null);

  useEffect(() => {
    const userId = getOrCreateUserId();
    const historyKey = `history_${userId}`;
    const savedData = JSON.parse(localStorage.getItem(historyKey)) || [];

    if (savedData && savedData.length >= 2) {
      setCurrentData(savedData[savedData.length - 1].input);
      setPreviousData(savedData[savedData.length - 2].input);
      console.log("Saved history from localStorage:", currentData);
    }
  }, []);

  const getComparisonRows = () => {
    if (!currentData || !previousData) return [];
    console.log("Current Data:", currentData);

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
      {/* Top Navigation Bar */}
      <nav className="w-full bg-white shadow-md py-4 fixed top-0 left-0 z-10">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          {/* Website Title */}
          <Link to="/" className="text-2xl font-bold text-blue-600">Diabetes Predictor</Link>

          {/* Navigation Links */}
          <div className="flex gap-6">
            <Link to="/predict" className="text-blue-700 hover:underline">Go to Prediction</Link>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <h1 className="text-2xl font-bold text-purple-700 mb-4 mt-24">
        📊 Comparison of Key Indicators Between Your Two Most Recent Predictions
      </h1>

      {!currentData || !previousData ? (
        <p className="text-gray-600">Not enough data available to make a comparison.</p>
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

export default FigureComparison;
