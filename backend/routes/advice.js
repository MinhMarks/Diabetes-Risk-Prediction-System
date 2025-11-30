const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

// Load environment variables
require('dotenv').config();

const XAI_API_KEY = process.env.XAI_API_KEY;

if (!XAI_API_KEY) {
  console.warn("Warning: XAI_API_KEY not set in environment variables. AI advice feature will not work.");
}

router.post('/api/get-advice', async (req, res) => {
  const { predictionLevel, patientData } = req.body;

  if (!predictionLevel || !patientData) {
    return res.status(400).json({ error: "Invalid request body: predictionLevel and patientData are required." });
  }

  // Extract symptoms from patientData
  const symptoms = [
    patientData.FrequentUrination === "1" ? "Đi tiểu thường xuyên" : null,
    patientData.ExcessiveThirst === "1" ? "Khát nước quá mức" : null,
    patientData.UnexplainedWeightLoss === "1" ? "Sụt cân không rõ lý do" : null,
    patientData.BlurredVision === "1" ? "Tầm nhìn mờ" : null,
    patientData.SlowHealingSores === "1" ? "Hồi phục chậm" : null,
    patientData.TinglingHandsFeet === "1" ? "Ngứa ran ở tay chân" : null,
  ].filter(Boolean); // Remove null values

  const disease = predictionLevel === "Normal" ? "Không có nguy cơ tiểu đường" : `Tiểu đường mức ${predictionLevel.split("Diabetes Level ")[1]}`;

  const prompt = `
  Bạn là một bác sĩ giỏi, hãy trả lời hoàn toàn bằng tiếng Việt, trình bày dễ hiểu cho người bình thường.

  1. Giải thích ngắn gọn nhưng đầy đủ về tình trạng "${disease}" (nguyên nhân, triệu chứng điển hình, nguy cơ và cách điều trị/cách phòng tránh, nếu có).
  2. Phân tích từng triệu chứng bệnh nhân đang có: [${symptoms.join(", ")}], đánh giá mối liên hệ giữa từng triệu chứng này với "${disease}". Nếu triệu chứng nào không điển hình hoặc hiếm gặp với tình trạng này thì hãy chỉ rõ và giải thích.
  3. Kết luận: Đưa ra lời khuyên ngắn gọn cho bệnh nhân, nhấn mạnh cần gặp bác sĩ chuyên khoa để được chẩn đoán chính xác và điều trị phù hợp.

  Trả lời bằng tiếng Việt, trình bày rõ ràng từng phần.
  `;

  const client = new OpenAI({
    apiKey: XAI_API_KEY,
    baseURL: "https://api.x.ai/v1",
  });

  try {
    const completion = await client.chat.completions.create({
      model: "grok-3-mini", // Use the same model as the reference
      messages: [
        { role: "system", content: "Bạn là một bác sĩ nhiệt tình, trả lời thân thiện, súc tích, dễ hiểu bằng tiếng Việt." },
        { role: "user", content: prompt }
      ]
    });
    res.status(200).json({ advice: completion.choices?.[0]?.message?.content || "Không có lời khuyên." });
  } catch (error) {
    console.error("xAI API error:", error.message);
    res.status(500).json({ error: error.message || "Không thể lấy lời khuyên." });
  }
});

module.exports = router;