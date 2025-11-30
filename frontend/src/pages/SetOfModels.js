import React, { useState } from "react";

import Gallery from 'react-image-gallery';
import 'react-image-gallery/styles/css/image-gallery.css';
import { savePrediction } from "../utils/predictionHistory";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../utils/authLocal";
import ReactMarkdown from 'react-markdown';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid
} from 'recharts';

function SetOfModels() {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [advice, setAdvice] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [model, setModel] = useState("decisionTree"); // Default model

  const [formData, setFormData] = useState({
    Age: '',
    Gender: 'Male',
    BMI: '',
    Smoking: '0',
    AlcoholConsumption: '',
    PhysicalActivity: '',
    FamilyHistoryDiabetes: '0',
    GestationalDiabetes: '0',
    PolycysticOvarySyndrome: '0',
    PreviousPreDiabetes: '0',
    Hypertension: '0',
    AntihypertensiveMedications: '0',
    Statins: '0',
    AntidiabeticMedications: '0',
    FrequentUrination: '0',
    ExcessiveThirst: '0',
    UnexplainedWeightLoss: '0',
    BlurredVision: '0',
    SlowHealingSores: '0',
    TinglingHandsFeet: '0',
    HeavyMetalsExposure: '0',
    OccupationalExposureChemicals: '0',
    WaterQuality: 'Good'
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!Object.values(formData).every(value => value !== "")) {
      alert("Please fill all fields.");
      return;
    }

    setLoading(true);
    setPrediction(null);
    setAdvice("");

    try {
      // Step 1: Get prediction from the backend
      const response = await fetch("http://localhost:5000/predictPatient", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          model,
          max_depth: model === "decisionTree" ? 11 : undefined // Only include max_depth for decisionTree
        }),
      });

      if (!response.ok) {
        throw new Error(`Prediction API failed: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setPrediction(data.prediction);

      // Save prediction to history
      savePrediction(
        formData,
        data.prediction,
        model === "decisionTree" ? "Decision Tree (maxDepth=11)" : model
      );

      // Step 2: Get advice from the advice API
      const predictionLevel = data.prediction === 0 ? "Normal" : "Diabetic"; // Backend returns 0 or 1

      const adviceResponse = await fetch("http://localhost:5001/api/get-advice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          predictionLevel,
          patientData: formData
        }),
      });

      if (!adviceResponse.ok) {
        throw new Error(`Advice API failed: ${adviceResponse.statusText}`);
      }

      const adviceData = await adviceResponse.json();
      setAdvice(adviceData.advice || "Không có lời khuyên.");
    } catch (error) {
      console.error("Error during prediction or advice fetch:", error.message);
      setAdvice("Không thể lấy lời khuyên lúc này. Vui lòng tham khảo ý kiến bác sĩ chuyên khoa.");
    } finally {
      // Update image URL only for decisionTree model
      if (model === "decisionTree") {
        setIsModalOpen(true);
      }
      setLoading(false);
    }
  };

  const chartData = [
    { name: "Age", User: +formData.Age || 0, NormalAvg: 35 },
    { name: "BMI", User: +formData.BMI || 0, NormalAvg: 25 },
    { name: "AlcoholConsumption", User: +formData.AlcoholConsumption || 0, NormalAvg: 10 },
    { name: "PhysicalActivity", User: +formData.PhysicalActivity || 0, NormalAvg: 5 },
  ];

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
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <nav className="w-full bg-white shadow-md py-4 fixed top-0 left-0 z-10">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600">Diabetes Predictor</Link>
          <div className="flex gap-6">
            <a href="/history" className="text-blue-700 hover:underline">Your History</a>
            <a href="/figure-comparison" className="text-blue-700 hover:underline">Analyse Your History</a>
          </div>
        </div>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow p-6 border">
          <h2 className="text-2xl font-bold mb-4 text-blue-700">📝 Input Your Data</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Model Selection</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                required
              >
                <option value="svm">SVM (Sklearn)</option>
                <option value="decisionTree">Decision Tree (Sklearn)</option>
                <option value="svm_scratch">SVM (Scratch)</option>
                <option value="LGBM">LightGBM (Library)</option>
                <option value="LGBM_scratch">LightGBM (Scratch)</option>
                <option value="XGB">XGBoost (Library)</option>
                <option value="XGB_scratch">XGBoost (Scratch)</option>
              </select>
            </div>
            {[
              { name: "Age", label: "Tuổi (0-100)", type: "number", min: 0, max: 100 },
              { name: "Gender", label: "Giới tính", type: "select", options: ["Male", "Female"] },
              { name: "BMI", label: "BMI (10-50)", type: "number", min: 10, max: 50, step: "0.1" },
              { name: "Smoking", label: "Có hút thuốc không?", type: "select", options: ["0", "1"] },
              { name: "AlcoholConsumption", label: "Uống bao nhiêu unit cồn 1 tuần (0-50)", type: "number", min: 0, max: 50 },
              { name: "PhysicalActivity", label: "Thể dục thể thao bao nhiêu tiếng 1 tuần (0-50)", type: "number", min: 0, max: 50 },
              { name: "FamilyHistoryDiabetes", label: "Gia đình có ai bị tiểu đường không?", type: "select", options: ["0", "1"] },
              { name: "GestationalDiabetes", label: "Có từng bị tiểu đường trong thai kỳ không? (chỉ dành cho phụ nữ)", type: "select", options: ["0", "1"] },
              { name: "PolycysticOvarySyndrome", label: "Có bị hội chứng buồng trứng đa nang không? (chỉ dành cho phụ nữ)", type: "select", options: ["0", "1"] },
              { name: "PreviousPreDiabetes", label: "Có từng bị tiền tiểu đường chưa?", type: "select", options: ["0", "1"] },
              { name: "Hypertension", label: "Có bị cao huyết áp không?", type: "select", options: ["0", "1"] },
              { name: "AntihypertensiveMedications", label: "Có sử dụng thuốc cao huyết áp không?", type: "select", options: ["0", "1"] },
              { name: "Statins", label: "Có sử dụng thuốc statin không (thuốc hạ mỡ máu)?", type: "select", options: ["0", "1"] },
              { name: "AntidiabeticMedications", label: "Có sử dụng thuốc chống tiểu đường không?", type: "select", options: ["0", "1"] },
              { name: "FrequentUrination", label: "Có triệu chứng đi tiểu thường xuyên không?", type: "select", options: ["0", "1"] },
              { name: "ExcessiveThirst", label: "Có bị khát nước quá mức không?", type: "select", options: ["0", "1"] },
              { name: "UnexplainedWeightLoss", label: "Gần đây có bị sụt cân không rõ lý do không?", type: "select", options: ["0", "1"] },
              { name: "BlurredVision", label: "Tầm nhìn có bị mờ không?", type: "select", options: ["0", "1"] },
              { name: "SlowHealingSores", label: "Có bị hồi phục chậm không?", type: "select", options: ["0", "1"] },
              { name: "TinglingHandsFeet", label: "Có bị ngứa ran ở tay chân không?", type: "select", options: ["0", "1"] },
              { name: "HeavyMetalsExposure", label: "Có thường xuyên tiếp xúc kim loại nặng không?", type: "select", options: ["0", "1"] },
              { name: "OccupationalExposureChemicals", label: "Nghề nghiệp có liên quan đến tiếp xúc các hóa chất không?", type: "select", options: ["0", "1"] },
              { name: "WaterQuality", label: "Chất lượng nước", type: "select", options: ["Good", "Bad"] },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{field.label}</label>
                {field.type === "select" ? (
                  <select
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    required
                  >
                    <option value="">Select...</option>
                    {field.options.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    min={field.min}
                    max={field.max}
                    step={field.step || "1"}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                    required
                  />
                )}
              </div>
            ))}
            <button
              type="submit"
              className="w-full mt-6 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? "🔄 Predicting..." : "🔍 Predict"}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 border flex flex-col items-center">
          <h3 className="text-2xl font-bold text-purple-700 mb-4">📊 Model Visualization & Advice</h3>
          <div className="w-full max-w-md">
            <Gallery
              items={[
                {

                  description: "Decision Tree"
                },
              ]}
              showFullscreenButton={true}
              showPlayButton={false}
              showThumbnails={false}
            />
            {prediction !== null && advice && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-left">
                <h4 className="text-lg font-semibold text-blue-700 mb-2">Lời Khuyên Từ Chuyên Gia AI</h4>
                <div className="prose prose-sm sm:prose-base max-w-none">
                  <ReactMarkdown>{advice}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {prediction !== null && (
          <div
            className={
              "rounded-xl shadow border p-6 text-center " +
              (prediction === 0 ? "bg-green-100 border-green-300" : "bg-red-100 border-red-300")
            }
          >
            <h3 className="text-2xl font-bold text-green-700 mb-2">✅ Prediction Result</h3>
            <p className={prediction === 0 ? "text-green-600 text-6xl font-bold" : "text-red-600 text-6xl font-bold"}>
              {prediction === 0 ? "Normal" : "Diabetic"}
            </p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow border p-6">
          <h3 className="text-xl font-bold text-blue-700 mb-4">
            📈 Your Data vs Normal Average
          </h3>
          <div className="w-full h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="User" fill="#8884d8" name="Your Input" />
                <Bar dataKey="NormalAvg" fill="#82ca9d" name="Normal Average" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
}

export default SetOfModels;