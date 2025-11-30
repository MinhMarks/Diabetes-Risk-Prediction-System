  import React from 'react';
  import { Card, CardContent } from "../components/ui/card";

  const Theory = () => {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6 text-center">Theory: Understanding SVM and Decision Tree</h1>

        <Card className="mb-8 shadow-lg">
          <CardContent>
            <h2 className="text-2xl font-semibold mb-4 text-blue-700">1. Support Vector Machine (SVM)</h2>
            <p className="text-base mb-2">
              Support Vector Machine (SVM) is a supervised learning algorithm used for classification and regression tasks. It works by finding the optimal hyperplane that separates different classes in the data.
            </p>
            <ul className="list-disc list-inside mb-2">
              <li>It tries to maximize the margin between the data points of different classes.</li>
              <li>SVM is effective in high-dimensional spaces.</li>
              <li>It can use kernel tricks to handle non-linear data.</li>
            </ul>
            <p className="text-sm text-gray-600">
              Example: In diabetes classification, SVM learns to separate "diabetic" vs. "non-diabetic" based on input features like glucose level, age, BMI, etc.
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardContent>
            <h2 className="text-2xl font-semibold mb-4 text-green-700">2. Decision Tree</h2>
            <p className="text-base mb-2">
              Decision Tree is a flowchart-like structure used for classification and regression. Each internal node represents a test on a feature, each branch a result of the test, and each leaf node a class label.
            </p>
            <ul className="list-disc list-inside mb-2">
              <li>Easy to interpret and visualize.</li>
              <li>Handles both numerical and categorical data.</li>
              <li>Can overfit, so pruning or limiting depth is important.</li>
            </ul>
            <p className="text-sm text-gray-600">
              Example: A decision tree might check "Is glucose {'>'} 130?" and branch accordingly to classify if the person is diabetic.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  };

  export default Theory;
