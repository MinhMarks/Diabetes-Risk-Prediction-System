// src/pages/WhatIsDiabetes.jsx

import { HeartPulse, AlertCircle, BookOpenCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function WhatIsDiabetes() {
  return (
    <div className="min-h-screen bg-white text-gray-800 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Tiêu đề */}
        <h1 className="text-4xl font-bold text-blue-600 flex items-center gap-3">
          <HeartPulse className="text-red-500" size={36} />
          What is Diabetes?
        </h1>

        {/* Giới thiệu */}
        <section>
          <h2 className="text-2xl font-semibold mb-2">Overview</h2>
          <p>
            Diabetes is a chronic health condition that affects how your body turns food into energy.
            There are different types of diabetes, each with distinct causes and effects.
          </p>
        </section>

        {/* Các loại tiểu đường */}
        <section>
          <h2 className="text-2xl font-semibold mb-2">Types of Diabetes</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li><strong>Type 1:</strong> The body does not produce insulin. Usually diagnosed in children and young adults.</li>
            <li><strong>Type 2:</strong> The body does not use insulin properly. Most common type, often linked to lifestyle.</li>
            <li><strong>Gestational:</strong> Diabetes that occurs during pregnancy, usually resolves after delivery.</li>
          </ul>
        </section>

        {/* Triệu chứng */}
        <section>
          <h2 className="text-2xl font-semibold mb-2">Common Symptoms</h2>
          <ul className="list-disc ml-6 space-y-1">
            <li>Frequent urination</li>
            <li>Extreme thirst</li>
            <li>Unexplained weight loss</li>
            <li>Blurred vision</li>
            <li>Fatigue</li>
          </ul>
        </section>

        {/* Liên kết tới các tổ chức y tế */}
        <section className="mt-8">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2 text-green-600">
            <BookOpenCheck /> Learn More from Trusted Sources
          </h2>
          <ul className="list-disc ml-6 space-y-2 text-blue-600">
            <li>
              <a
                href="https://www.who.int/health-topics/diabetes"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                World Health Organization (WHO)
              </a>
            </li>
            <li>
              <a
                href="https://www.cdc.gov/diabetes/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Centers for Disease Control and Prevention (CDC)
              </a>
            </li>
            <li>
              <a
                href="https://www.diabetes.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                American Diabetes Association
              </a>
            </li>
          </ul>
        </section>

        {/* Nút quay lại hoặc sang các trang khác */}
        <div className="mt-10">
          <Link
            to="/predictPatient"
            className="inline-block bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition"
          >
            Start a Prediction
          </Link>
        </div>
      </div>
    </div>
  );
}
