// src/utils/predictionHistory.js
import { getOrCreateUserId } from "./UserId.js";

export function savePrediction(inputData, result, modelUsed) {
  const userId = getOrCreateUserId();
  const historyKey = `history_${userId}`;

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

export function getPredictionHistory() {
  const userId = getOrCreateUserId();
  const historyKey = `history_${userId}`;
  return JSON.parse(localStorage.getItem(historyKey)) || [];
}
