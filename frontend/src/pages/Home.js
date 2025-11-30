// CODE HOÀN CHỈNH CHO FILE Home.js CỦA BẠN
// Chỉ cần copy tất cả và dán đè lên file cũ.

import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import React, { useState } from "react";
import { getCurrentUser } from "../utils/authLocal";
import Footer from "../components/Footer"; // Đảm bảo bạn đã có file này

const faqs = [
  {
    question: "Tiểu đường có thể chữa khỏi hoàn toàn không?",
    answer:
      "Không. Hiện nay, tiểu đường (đặc biệt là type 1 và type 2 giai đoạn muộn) chưa thể chữa khỏi hoàn toàn. Tuy nhiên, bệnh có thể kiểm soát tốt bằng chế độ ăn, luyện tập, dùng thuốc đều đặn. Người bệnh sống khỏe mạnh, bình thường nếu tuân thủ điều trị.",
  },
  {
    question: "Tiểu đường type 2 có thể phòng ngừa được không?",
    answer:
      "Có. Đây là loại tiểu đường hoàn toàn có thể phòng ngừa hoặc trì hoãn khởi phát nếu duy trì lối sống lành mạnh: ăn uống khoa học, vận động thường xuyên, kiểm soát cân nặng và stress.",
  },
  {
    question: "Người gầy có mắc tiểu đường không?",
    answer:
      "Có. Dù thừa cân là yếu tố nguy cơ chính, nhưng người gầy vẫn có thể bị tiểu đường, nhất là khi có yếu tố di truyền, chế độ ăn uống không hợp lý, stress kéo dài hoặc ít vận động.",
  },
  {
    question: "Ăn ngọt có gây tiểu đường không?",
    answer:
      "Gián tiếp. Ăn nhiều đường làm tăng nguy cơ thừa cân, béo phì – một nguyên nhân chính gây tiểu đường type 2. Ngoài ra, đường tinh luyện làm tăng nhanh đường huyết và gây kháng insulin.",
  },
  {
    question: "Tiểu đường có được ăn trái cây không?",
    answer:
      "Được, nhưng nên chọn loại trái cây ít đường như: táo, bưởi, dâu, lê, thanh long, ổi. Hạn chế chuối chín, xoài, nhãn, sầu riêng. Ăn với lượng vừa phải và tránh uống nước ép trái cây (dễ làm tăng đường huyết nhanh).",
  },
  {
    question: "Tiểu đường có nguy hiểm không?",
    answer:
      "Rất nguy hiểm nếu không kiểm soát tốt. Bệnh có thể gây mù lòa, suy thận, nhồi máu cơ tim, đột quỵ, hoại tử chi… Tuy nhiên, nếu điều trị đúng và theo dõi sát, nhiều người bệnh vẫn sống khỏe mạnh, tuổi thọ không khác biệt so với người bình thường.",
  },
  {
    question: "Có cần kiêng hoàn toàn tinh bột không?",
    answer:
      "Không. Tinh bột vẫn là nguồn năng lượng quan trọng. Tuy nhiên, người tiểu đường nên giảm lượng tinh bột, chọn loại chậm hấp thu như gạo lứt, ngũ cốc nguyên cám, khoai lang thay vì cơm trắng, bánh mì trắng.",
  },
  {
    question: "Tiểu đường có lây không?",
    answer:
      "Không. Tiểu đường không phải bệnh truyền nhiễm, không lây qua tiếp xúc hay ăn uống chung.",
  },
  {
    question: "Có thể sinh con bình thường nếu bị tiểu đường thai kỳ không?",
    answer:
      "Có. Nếu kiểm soát tốt đường huyết bằng ăn uống, vận động và dùng thuốc (nếu cần), thai phụ vẫn có thể sinh con khỏe mạnh. Cần theo dõi sát tại các cơ sở y tế chuyên khoa.",
  },
  {
    question: "Dấu hiệu sớm để nhận biết bệnh tiểu đường là gì?",
    answer:
      "Khát nước nhiều, tiểu nhiều, sụt cân không rõ nguyên nhân, mệt mỏi kéo dài, vết thương lâu lành, hay nhiễm trùng… Nếu có các dấu hiệu này, nên đi khám để kiểm tra đường huyết sớm.",
  },
];

const nearbyHospitals = [
    {
      name: "Bệnh viện Đa khoa Thủ Đức",
      distance: 1.2,
      stars: 5,
      image: "/thu-duc-hospital.jpg",
    },
    {
      name: "Bệnh viện TP. Thủ Đức (Linh Trung)",
      distance: 2.3,
      stars: 4,
      image: "/tp-thu-duc-hospital.jpg",
    },
    {
      name: "Bệnh viện Lê Văn Việt",
      distance: 3.1,
      stars: 4,
      image: "/le-van-viet-hospital.jpg",
    },
    {
      name: "BV Đa khoa Khu vực Thủ Đức",
      distance: 2.9,
      stars: 3,
      image: "/da-khoa-thu-duc.jpg",
    },
];

const sections = [
  {
    id: "intro",
    title: "Project Introduction",
    description:
      "This project uses machine learning to predict diabetes, helping users detect it early and monitor their health condition.",
    background: "/doctor-working-AI.avif",
  },
  {
    id: "why",
    title: "Why Choose This Topic?",
    description:
      "Diabetes is one of the leading causes of death. Early detection helps reduce the risk of serious complications.",
    background: "/Diabete.jpg",
  },
  {
    id: "dataset",
    title: "Dataset",
    description:
      "We use the Pima Indians Diabetes dataset from Kaggle, which contains medical indicators of over 700 women to train the model.",
    background: "/kaggle.png",
  },
  {
    id: "theory",
    title: "Applied Theory",
    description:
      "Models such as SVM and Decision Tree are applied to classify the likelihood of diabetes based on input health indicators.",
    background: "/SVMandDT.jpg",
  },
  {
    id: "compare",
    title: "Health Metrics Comparison",
    description:
      "The comparison feature helps users track changes in their health over time, allowing them to adjust their lifestyle accordingly.",
    background: "/Comparison.webp",
  },
];

function Home() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleIndex = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const navigate = useNavigate();

  const handleVersionSelect = (version) => {
    if (version === "doctor") {
      navigate("/predictDoctor");
    } else {
      navigate("/predictPatient");
    }
  };
  const user = getCurrentUser();
  
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <main className="flex-grow">
        {/* Main Content */}
        <div className="text-center space-y-6 mt-20 mb-10 px-4">
          <h1 className="text-4xl font-bold text-blue-600">Diabetes Predictor</h1>
          <h2 className="text-2xl text-gray-700">Welcome to the Diabetes Prediction Utility</h2>
          <p className="text-lg text-gray-600">Predict your risk of diabetes using advanced machine learning models!</p>
        </div>

        {/* Version Selector */}
        <div className="text-center mb-16 px-4">
          <h3 className="text-xl font-semibold mb-2 text-gray-800">Choose Your Version:</h3>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => handleVersionSelect("patient")}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg shadow-md transition"
            >
              Patient Version
            </button>
            <button
              onClick={() => handleVersionSelect("doctor")}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg shadow-md transition"
            >
              Doctor Version
            </button>
          </div>
        </div>

        {/* const user = getCurrentUser(); */}
        {user && (
          <div className="w-full max-w-6xl mx-auto px-4 mb-16">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">🏥 Các bệnh viện gần đây</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...nearbyHospitals]
                .sort((a, b) => b.stars - a.stars || a.distance - b.distance)
                .map((hospital, index) => (
                  <div key={index} className="bg-white border rounded-xl overflow-hidden shadow hover:shadow-lg transition">
                    <img src={hospital.image} alt={hospital.name} className="w-full h-40 object-cover" />
                    <div className="p-4">
                      <h4 className="text-lg font-semibold text-blue-700">{hospital.name}</h4>
                      <p className="text-gray-600">📍 Cách {hospital.distance} km</p>
                      <p className="text-yellow-500 text-sm mt-1">
                        {"★".repeat(hospital.stars)}{"☆".repeat(5 - hospital.stars)}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
        

        {/* Section List with Snap Scrolling */}
        <div className="w-full h-screen overflow-y-scroll snap-y snap-mandatory">
          {sections.map((section) => (
            <motion.section
              key={section.id}
              className="relative h-screen w-full snap-start flex items-center justify-center text-white"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1 }}
              style={{
                backgroundImage: `url(${section.background})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute inset-0 bg-black/40" />
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
                className="relative z-10 max-w-2xl text-center px-4"
              >
                <h2 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-xl">{section.title}</h2>
                <p className="text-lg md:text-xl drop-shadow-lg">{section.description}</p>
              </motion.div>
            </motion.section>
          ))}
        </div>

         {/* === PHẦN FAQ ĐƯỢC THÊM VÀO ĐÂY === */}
        <div className="w-full max-w-4xl mx-auto px-4 py-16">
          <h3 className="text-3xl font-bold text-center text-gray-800 mb-8">
            Câu hỏi thường gặp (FAQs)
          </h3>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden border">
                <button
                  onClick={() => toggleIndex(index)}
                  className="w-full text-left p-4 flex justify-between items-center font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none"
                >
                  <span className="pr-4">{faq.question}</span>
                  <span className="text-xl font-light">{openIndex === index ? "−" : "+"}</span>
                </button>
                {openIndex === index && (
                  <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <p className="text-gray-600">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
      </main>

      {/* <Footer /> */}
    </div>
  );
}

export default Home;