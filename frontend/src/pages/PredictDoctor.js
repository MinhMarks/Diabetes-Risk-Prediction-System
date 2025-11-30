import { useState } from "react";
import Gallery from 'react-image-gallery';
import 'react-image-gallery/styles/css/image-gallery.css';
import { Modal } from 'react-bootstrap';
import { savePrediction } from "../utils/predictionHistoryDoctor";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../utils/authLocal";
import ReactMarkdown from 'react-markdown';
import { Disclosure } from '@headlessui/react';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  CartesianGrid
} from 'recharts';

function PredictDoctor() {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false); // Add loading state
  const [modelType, setModelType] = useState("svm");
  const [maxDepth, setMaxDepth] = useState(4);
  const [currentImageUrl, setCurrentImageUrl] = useState("http://localhost:5000/svm_plot");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [advice, setAdvice] = useState(""); // New state for advice

  const [patientInfo, setPatientInfo] = useState({
    name: "",
    id: "",
  });

  const [formData, setFormData] = useState({
    Age: '',
    Gender: '',
    BMI: '',
    Smoking: '',
    AlcoholConsumption: '',
    PhysicalActivity: '',
    FamilyHistoryDiabetes: '',
    GestationalDiabetes: '',
    PolycysticOvarySyndrome: '',
    PreviousPreDiabetes: '',
    Hypertension: '',
    AntihypertensiveMedications: '',
    Statins: '',
    AntidiabeticMedications: '',
    FrequentUrination: '',
    ExcessiveThirst: '',
    UnexplainedWeightLoss: '',
    BlurredVision: '',
    SlowHealingSores: '',
    TinglingHandsFeet: '',
    HeavyMetalsExposure: '',
    OccupationalExposureChemicals: '',
    WaterQuality: '',
    SystolicBP: '',
    DiastolicBP: '',
    FastingBloodSugar: '',
    HbA1c: '',
    SerumCreatinine: '',
    BUNLevels: '',
    CholesterolTotal: '',
    CholesterolLDL: '',
    CholesterolHDL: '',
    CholesterolTriglycerides: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePatientChange = (e) => {
    setPatientInfo({
      ...patientInfo,
      [e.target.name]: e.target.value,
    });
  };

  const handleModelChange = (e) => {
    setModelType(e.target.value);
    setPrediction(null); // Reset prediction when model changes
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!Object.values(formData).every(value => value !== "")) {
      alert("Please fill all fields.");
      return;
    }

    setLoading(true); // Start loading
    setPrediction(null); // Reset prediction before new call

    try {
      // Step 1: Get prediction from your existing endpoint
      const response = await fetch("http://localhost:5000/predictDoctor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          model: "decisionTree",
          max_depth: 11
        }),
      });

      if (!response.ok) {
        throw new Error(`Prediction API failed: ${response.statusText}`);
      }

      const data = await response.json();
      setPrediction(data.prediction);

      savePrediction(
        formData,
        data.prediction,
        "Decision Tree (maxDepth=11)"
      );

      // Step 2: Get advice from the backend advice endpoint
      const predictionLevel = data.prediction === 0 ? "Normal" : data.prediction === 1 ? "Diabetes Level 1" : data.prediction === 2 ? "Diabetes Level 2" : "Diabetes Level 3";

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
      setCurrentImageUrl(`http://localhost:5000/DecisionTreeScratch_image?ts=${Date.now()}`);
      setIsModalOpen(true);
      setLoading(false); // Stop loading
    }
  };

  const chartData = [
    { name: "SystolicBP", User: +formData.SystolicBP || 0, NormalAvg: 120 },
    { name: "DiastolicBP", User: +formData.DiastolicBP || 0, NormalAvg: 80 },
    { name: "FastingBloodSugar", User: +formData.FastingBloodSugar || 0, NormalAvg: 100 },
    { name: "HbA1c", User: +formData.HbA1c || 0, NormalAvg: 5.5 },
    { name: "CholesterolTotal", User: +formData.CholesterolTotal || 0, NormalAvg: 200 },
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
            <a href="/historyDoctor" className="text-blue-700 hover:underline">Patient History</a>
            <a href="/figure-comparisonDctor" className="text-blue-700 hover:underline">Analyse Patient History</a>
          </div>
        </div>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow p-6 border">
          <h2 className="text-2xl font-bold mb-4 text-blue-700">📝 Input Your Data</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-medium mb-1">Patient Name</label>
              <input
                type="text"
                name="name"
                onChange={handlePatientChange}
                value={patientInfo.name}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Patient ID</label>
              <input
                type="text"
                name="id"
                onChange={handlePatientChange}
                value={patientInfo.id}
                className="w-full p-2 border rounded"
                required
              />
            </div>

            {[
              { name: "Age", label: "Age (0-100)", type: "number", min: 0, max: 100 },
{ name: "Gender", label: "Gender", type: "select", options: ["Female", "Male"] },
{ name: "BMI", label: "BMI (10-50)", type: "number", min: 10, max: 50, step: "0.1" },
{ name: "Smoking", label: "Do you smoke?", type: "select", options: ["0", "1"] },
{ name: "AlcoholConsumption", label: "How much alcohol do you consume per week (ml)? (0-500)", type: "number", min: 0, max: 500 },
{ name: "PhysicalActivity", label: "How many hours of physical activity per week? (0-50)", type: "number", min: 0, max: 50 },
{ name: "FamilyHistoryDiabetes", label: "Family history of diabetes?", type: "select", options: ["0", "1"] },
{ name: "GestationalDiabetes", label: "Have you ever had gestational diabetes? (Females only)", type: "select", options: ["0", "1"] },
{ name: "PolycysticOvarySyndrome", label: "Do you have polycystic ovary syndrome? (Females only)", type: "select", options: ["0", "1"] },
{ name: "PreviousPreDiabetes", label: "Have you ever had prediabetes?", type: "select", options: ["0", "1"] },
{ name: "Hypertension", label: "Do you have high blood pressure?", type: "select", options: ["0", "1"] },
{ name: "AntihypertensiveMedications", label: "Do you use antihypertensive medications?", type: "select", options: ["0", "1"] },
{ name: "Statins", label: "Do you take statins (cholesterol-lowering drugs)?", type: "select", options: ["0", "1"] },
{ name: "AntidiabeticMedications", label: "Do you take antidiabetic medications?", type: "select", options: ["0", "1"] },
{ name: "FrequentUrination", label: "Do you experience frequent urination?", type: "select", options: ["0", "1"] },
{ name: "ExcessiveThirst", label: "Do you experience excessive thirst?", type: "select", options: ["0", "1"] },
{ name: "UnexplainedWeightLoss", label: "Have you had unexplained weight loss recently?", type: "select", options: ["0", "1"] },
{ name: "BlurredVision", label: "Do you have blurred vision?", type: "select", options: ["0", "1"] },
{ name: "SlowHealingSores", label: "Do you have slow-healing sores?", type: "select", options: ["0", "1"] },
{ name: "TinglingHandsFeet", label: "Do you feel tingling in hands or feet?", type: "select", options: ["0", "1"] },
{ name: "HeavyMetalsExposure", label: "Are you frequently exposed to heavy metals?", type: "select", options: ["0", "1"] },
{ name: "OccupationalExposureChemicals", label: "Is your job related to chemical exposure?", type: "select", options: ["0", "1"] },
{ name: "WaterQuality", label: "Water quality", type: "select", options: ["Good", "Bad"] },
{ name: "SystolicBP", label: "Systolic blood pressure (60-300)", type: "number", min: 60, max: 300 },
{ name: "DiastolicBP", label: "Diastolic blood pressure (40-190)", type: "number", min: 40, max: 190 },
{ name: "FastingBloodSugar", label: "Fasting blood sugar level (60-250)", type: "number", min: 60, max: 250 },
{ name: "HbA1c", label: "Hemoglobin A1c level (4-10)", type: "number", min: 4, max: 10 },
{ name: "SerumCreatinine", label: "Serum creatinine level (0.4-5)", type: "number", min: 0.4, max: 5 },
{ name: "BUNLevels", label: "Blood urea nitrogen (BUN) level (5-50)", type: "number", min: 5, max: 50 },
{ name: "CholesterolTotal", label: "Total cholesterol (150-300)", type: "number", min: 150, max: 300 },
{ name: "CholesterolLDL", label: "LDL cholesterol (bad cholesterol) (50-200)", type: "number", min: 50, max: 200 },
{ name: "CholesterolHDL", label: "HDL cholesterol (good cholesterol) (20-100)", type: "number", min: 20, max: 100 },
{ name: "CholesterolTriglycerides", label: "Triglycerides level (50-400)", type: "number", min: 50, max: 400 },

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
                    step={field.name === "HbA1c" || field.name === "SerumCreatinine" ? "0.1" : "1"}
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
          <h3 className="text-2xl font-bold text-purple-700 mb-4">📊 Model Visualization</h3>
          <div className="w-full max-w-md">
            <Gallery
              items={[{
                original: currentImageUrl,
                thumbnail: currentImageUrl,
                description: modelType === "decisionTree" ? "Decision Tree" : "SVM Plot"
              }]}
              showFullscreenButton={true}
              showPlayButton={false}
              showThumbnails={false}
            />

            {prediction !== null && advice && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-left">
            <h4 className="text-lg font-semibold text-blue-700 mb-2">Lời Khuyên Từ Chuyên Gia AI</h4>
            
            {/* ---- THAY ĐỔI QUAN TRỌNG Ở ĐÂY ---- */}
            {/* Bỏ thẻ <p> cũ và thay bằng khối div với ReactMarkdown */}
            <div className="prose prose-sm sm:prose-base max-w-none">
              <ReactMarkdown>{advice}</ReactMarkdown>
            </div>
            {/* ---- KẾT THÚC THAY ĐỔI ---- */}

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
              (prediction === 0
                ? "bg-green-100 border-green-300"
                : prediction === 1
                ? "bg-yellow-100 border-yellow-300"
                : prediction === 2
                ? "bg-orange-100 border-orange-300"
                : "bg-red-100 border-red-300")
            }
          >
            <h3 className="text-2xl font-bold text-green-700 mb-2">✅ Prediction Result</h3>
            <p className={
              prediction === 0
                ? "text-green-600 text-6xl font-bold"
                : prediction === 1
                ? "text-yellow-600"
                : prediction === 2
                ? "text-orange-600"
                : "text-red-600"
            }>
              {prediction === 0
                ? "Normal"
                : prediction === 1
                ? "Diabetes Level 1"
                : prediction === 2
                ? "Diabetes Level 2"
                : "Diabetes Level 3"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PredictDoctor;