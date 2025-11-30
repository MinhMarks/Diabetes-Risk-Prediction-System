import React, { useState } from "react";
import { getPredictionHistoryByPatientId } from "../utils/predictionHistoryDoctor";
import { getCurrentUser } from "../utils/authLocal";
import { Link } from "react-router-dom";

function HistoryDoctor() {  
  const [patientId, setPatientId] = useState("");
  const [history, setHistory] = useState([]);

  const handleFetchHistory = () => {
    const fetched = getPredictionHistoryByPatientId(patientId.trim());
    setHistory(fetched);
  };

  const user = getCurrentUser();
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[200px] bg-yellow-100 border border-yellow-400 text-yellow-800 rounded-lg p-6 max-w-md mx-auto my-12">
        <p className="mb-4 text-lg font-semibold">Please log in to use this feature.</p>
        <Link
          to="/register"
          className="inline-block bg-yellow-400 text-yellow-900 font-semibold px-5 py-2 rounded-lg hover:bg-yellow-500 transition"
        >
          Register Here
        </Link>
      </div>
    );
  }
  return (
    <div className="p-8 max-w-4xl mx-auto bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-blue-700">🩺 View Patient History</h1>

      <div className="flex gap-4 items-center mb-6">
        <input
          type="text"
          placeholder="Enter Patient ID..."
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          className="border p-2 rounded w-full"
        />
        <button
          onClick={handleFetchHistory}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          🔍 View History
        </button>
      </div>

      {history.length === 0 ? (
        <p className="text-gray-600">No history found for this ID.</p>
      ) : (
        <div className="space-y-4">
          {history.map((entry, index) => (
            <div key={index} className="p-4 border rounded bg-white shadow">
              <p><strong>Timestamp:</strong> {new Date(entry.timestamp).toLocaleString()}</p>
              <p><strong>Model:</strong> {entry.model}</p>
              <p><strong>Prediction Result:</strong> {entry.result}</p>
              <details className="mt-2">
                <summary className="cursor-pointer text-blue-600">Input Details</summary>
                <pre className="bg-gray-100 p-2 mt-2 rounded text-sm overflow-auto">{JSON.stringify(entry.input, null, 2)}</pre>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HistoryDoctor;
//       <section