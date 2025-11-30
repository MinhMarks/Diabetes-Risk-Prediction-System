// src/components/DataVisualizationPopup.jsx

import React, { useState } from "react";
import Modal from "react-modal";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, Legend } from "recharts";

// Mảng dữ liệu mẫu
const data = [
  { feature: "Glucose", User: 145, HealthyAvg: 110 },
  { feature: "BloodPressure", User: 85, HealthyAvg: 75 },
  { feature: "BMI", User: 34.2, HealthyAvg: 27.5 },
  { feature: "Age", User: 50, HealthyAvg: 35 },
  { feature: "Insulin", User: 180, HealthyAvg: 90 },
  { feature: "SkinThickness", User: 35, HealthyAvg: 25 },
  { feature: "Pregnancies", User: 3, HealthyAvg: 1 },
  { feature: "DPF", User: 0.7, HealthyAvg: 0.4 },
];

export default function DataVisualizationPopup({ isOpen, toggleModal }) {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={toggleModal}
      contentLabel="Data Visualization"
      className="w-full max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-lg"
      overlayClassName="fixed inset-0 bg-black bg-opacity-50"
    >
      <div className="flex flex-col items-center">
        <h2 className="text-3xl font-bold mb-6 text-blue-700">User vs Healthy Average</h2>

        <RadarChart outerRadius={150} width={500} height={400} data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="feature" tick={{ fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, "dataMax"]} />
          <Radar name="User" dataKey="User" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
          <Radar
            name="Healthy Average"
            dataKey="HealthyAvg"
            stroke="#82ca9d"
            fill="#82ca9d"
            fillOpacity={0.5}
          />
          <Tooltip />
          <Legend />
        </RadarChart>

        <button
          onClick={toggleModal}
          className="mt-6 bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600 transition"
        >
          Close
        </button>
      </div>
    </Modal>
  );
}
