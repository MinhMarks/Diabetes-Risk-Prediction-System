import React from 'react';
import { Link } from 'react-router-dom';

function Academic() {
  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-blue-700 text-center">Academic Resources</h1>
      <p className="text-lg text-gray-600 text-center">
        Explore academic content related to diabetes prediction, including datasets, theoretical foundations, and model comparisons.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Dataset Card */}
        <Link to="/dataset" className="block p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition">
          <h2 className="text-xl font-semibold text-blue-600 mb-2">Dataset</h2>
          <p className="text-gray-600">
            Access the dataset used for diabetes prediction, including details on features and data collection.
          </p>
        </Link>

        {/* Theory Card */}
        <Link to="/theory" className="block p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition">
          <h2 className="text-xl font-semibold text-blue-600 mb-2">Theory</h2>
          <p className="text-gray-600">
            Learn about the theoretical foundations behind diabetes prediction models and methodologies.
          </p>
        </Link>

        {/* Model Comparison Card */}
        <Link to="/comparison" className="block p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition">
          <h2 className="text-xl font-semibold text-blue-600 mb-2">Model Comparison</h2>
          <p className="text-gray-600">
            Compare different machine learning models used for diabetes prediction based on performance metrics.
          </p>
        </Link>

        <Link to="/set-of-models" className="block p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition">
          <h2 className="text-xl font-semibold text-blue-600 mb-2">Try models</h2>
          <p className="text-gray-600">
            Run predictions using various models to see how they perform on your data.
          </p>
        </Link>

        {/* Add more academic-related links as needed */}
      </div>
    </div>
  );
}

export default Academic;