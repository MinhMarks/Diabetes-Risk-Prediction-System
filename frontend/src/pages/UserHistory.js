// src/pages/UserHistory.jsx
import { useEffect, useState } from "react";
import { getPredictionHistory } from "../utils/predictionHistory";
import { getCurrentUser } from "../utils/authLocal";
import { Link } from "react-router-dom";


function UserHistory() {

  const [history, setHistory] = useState([]);
  useEffect(() => {
    const data = getPredictionHistory();
    setHistory(data.reverse()); // mới nhất ở trên
  }, []);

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
    <div className="min-h-screen bg-white p-6">
      <h1 className="text-3xl font-bold text-blue-600 mb-4">🕘 Your Prediction History</h1>

      {history.length === 0 ? (
        <p className="text-gray-500">You don't have any predictions yet.</p>
      ) : (
        <div className="space-y-4">
          {history.map((entry, index) => (
            <div
              key={index}
              className="border border-gray-300 rounded p-4 shadow-sm bg-gray-50"
            >
              <p className="text-sm text-gray-500">
                📅 {new Date(entry.timestamp).toLocaleString()}
              </p>
              <p className="font-semibold text-blue-700">
                🔍 Model used: {entry.model}
              </p>
              <p className="text-green-700">
                ✅ Result: {entry.result}
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-blue-500">View Input Data</summary>
                <ul className="ml-4 list-disc text-sm text-gray-600">
                  {Object.entries(entry.input).map(([key, value]) => (
                    <li key={key}>
                      <strong>{key}:</strong> {value}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserHistory;
