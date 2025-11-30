import React from 'react';
import { Card, CardContent } from "../components/ui/card";

const Dataset = () => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Dataset Introduction</h1>

      <Card className="mb-8 shadow-md">
        <CardContent>
          <p className="text-base mb-4">
            The dataset used in this project is the <strong>Pima Indians Diabetes Dataset</strong>, originally provided by the National Institute of Diabetes and Digestive and Kidney Diseases. It contains medical diagnostic measurements to predict whether a patient has diabetes.
          </p>
          <ul className="list-disc list-inside text-base space-y-1">
            <li><strong>Total Samples:</strong> 768</li>
            <li><strong>Target Variable:</strong> Outcome (0 = No Diabetes, 1 = Diabetes)</li>
            <li><strong>Features:</strong></li>
            <ul className="list-inside list-disc ml-6">
              <li>Pregnancies</li>
              <li>Glucose</li>
              <li>BloodPressure</li>
              <li>SkinThickness</li>
              <li>Insulin</li>
              <li>BMI</li>
              <li>DiabetesPedigreeFunction</li>
              <li>Age</li>
            </ul>
          </ul>
        </CardContent>
      </Card>

      <Card className="shadow-md">
        <CardContent>
          <h2 className="text-xl font-semibold mb-2">Sample Statistics (overview)</h2>
          <table className="w-full text-left border mt-2 text-sm">
            <thead>
              <tr>
                <th className="border px-2 py-1">Feature</th>
                <th className="border px-2 py-1">Mean</th>
                <th className="border px-2 py-1">Min</th>
                <th className="border px-2 py-1">Max</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border px-2 py-1">Glucose</td><td className="border px-2 py-1">120.9</td><td className="border px-2 py-1">0</td><td className="border px-2 py-1">199</td></tr>
              <tr><td className="border px-2 py-1">BloodPressure</td><td className="border px-2 py-1">69.1</td><td className="border px-2 py-1">0</td><td className="border px-2 py-1">122</td></tr>
              <tr><td className="border px-2 py-1">BMI</td><td className="border px-2 py-1">31.9</td><td className="border px-2 py-1">0</td><td className="border px-2 py-1">67.1</td></tr>
              <tr><td className="border px-2 py-1">Age</td><td className="border px-2 py-1">33.2</td><td className="border px-2 py-1">21</td><td className="border px-2 py-1">81</td></tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dataset;
