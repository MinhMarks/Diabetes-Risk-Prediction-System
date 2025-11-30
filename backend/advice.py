from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})  # Allow CORS for frontend

# Initialize OpenAI client with xAI API configuration
# IMPORTANT: Set XAI_API_KEY in .env file, never hardcode!
XAI_API_KEY = os.getenv("XAI_API_KEY")
if not XAI_API_KEY:
    print("Warning: XAI_API_KEY not set. AI advice feature will not work.")
    print("Please set XAI_API_KEY in your .env file")

client = OpenAI(
    api_key=XAI_API_KEY or "dummy_key",
    base_url="https://api.x.ai/v1"
)

@app.route('/api/get-advice', methods=['POST'])
def get_advice():
    try:
        # Get data from the request
        data = request.get_json()
        prediction_level = data.get('predictionLevel')
        patient_data = data.get('patientData')

        # Validate input
        if not prediction_level or not patient_data:
            return jsonify({"error": "Missing predictionLevel or patientData"}), 400

        # Extract symptoms from patientData
        symptoms = [
            "Đi tiểu thường xuyên" if patient_data.get("FrequentUrination") == "1" else None,
            "Khát nước quá mức" if patient_data.get("ExcessiveThirst") == "1" else None,
            "Sụt cân không rõ lý do" if patient_data.get("UnexplainedWeightLoss") == "1" else None,
            "Tầm nhìn mờ" if patient_data.get("BlurredVision") == "1" else None,
            "Hồi phục chậm" if patient_data.get("SlowHealingSores") == "1" else None,
            "Ngứa ran ở tay chân" if patient_data.get("TinglingHandsFeet") == "1" else None,
        ]
        symptoms = [s for s in symptoms if s is not None]

        # Determine disease based on prediction level
        disease = "Không có nguy cơ tiểu đường" if prediction_level == "Normal" else \
                  f"Tiểu đường mức {prediction_level.split('Diabetes Level ')[1]}"

        # Construct prompt for Grok
        prompt = f"""
        Bạn là một bác sĩ giỏi, hãy trả lời hoàn toàn bằng tiếng Việt, trình bày dễ hiểu cho người bình thường.

        1. Giải thích ngắn gọn nhưng đầy đủ về tình trạng "{disease}" (nguyên nhân, triệu chứng điển hình, nguy cơ và cách điều trị/cách phòng tránh, nếu có).
        2. Phân tích từng triệu chứng bệnh nhân đang có: [{', '.join(symptoms)}], đánh giá mối liên hệ giữa từng triệu chứng này với "{disease}". Nếu triệu chứng nào không điển hình hoặc hiếm gặp với tình trạng này thì hãy chỉ rõ và giải thích.
        3. Kết luận: Đưa ra lời khuyên ngắn gọn cho bệnh nhân, nhấn mạnh cần gặp bác sĩ chuyên khoa để được chẩn đoán chính xác và điều trị phù hợp.

        Trả lời bằng tiếng Anh, trình bày rõ ràng từng phần.

          Please structure your advice in clear, easy-to-read Markdown with headings for:
          1.  *Overall Health Summary*: A brief, encouraging summary of the prediction.
          2.  *Key Factor Analysis*: Briefly analyze 2-3 key data points from the patient's form (e.g., BMI, Physical Activity).
          3.  *Actionable Recommendations*: Provide a bulleted list of specific, practical advice on diet, exercise, and monitoring.
          4.  *Important Disclaimer*: Remind the user to consult a professional doctor.
        """

        # Call xAI API
        response = client.chat.completions.create(
            model="grok-3-mini",  # Use the appropriate model available from xAI
            messages=[
                {"role": "system", "content": "Bạn là một bác sĩ nhiệt tình, trả lời thân thiện, súc tích, dễ hiểu bằng tiếng Việt."},
                {"role": "user", "content": prompt}
            ]
        )

        # Extract advice from response
        advice = response.choices[0].message.content

        # Return JSON response
        return jsonify({"advice": advice})

    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)  # Use a different port to avoid conflict with app.py