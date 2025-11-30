// src/utils/predictionHistory.js
import { getOrCreateUserId } from "./UserId.js";

export function savePrediction(inputData, result, modelUsed) {
  const patientId = inputData.ID;
  const historyKey = `history_patient_${patientId}`;

  const newEntry = {
    timestamp: new Date().toISOString(),
    model: modelUsed,
    input: inputData,
    result: result,
  };

  const currentHistory = JSON.parse(localStorage.getItem(historyKey)) || [];
  currentHistory.push(newEntry);
  localStorage.setItem(historyKey, JSON.stringify(currentHistory));
}

// Lấy lịch sử dự đoán của bệnh nhân theo ID
export function getPredictionHistoryByPatientId(patientId) {
  const historyKey = `history_patient_${patientId}`;
  return JSON.parse(localStorage.getItem(historyKey)) || [];
}