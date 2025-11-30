import React from 'react';

const Guide = () => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">User Guide</h1>

      <div className="mb-6">
        <p className="text-base">
          This tool allows you to input medical diagnostic features to predict the likelihood of diabetes using two machine learning models: SVM and Decision Tree.
        </p>
        <ul className="list-disc list-inside mt-4 space-y-1">
          <li>Step 1: Go to the prediction page</li>
          <li>Step 2: Enter required medical values</li>
          <li>Step 3: Choose a prediction model (SVM or Decision Tree)</li>
          <li>Step 4: View prediction result and model visualization</li>
        </ul>
      </div>

      <div className="w-full aspect-video">
        <iframe
          className="w-full h-full rounded-xl shadow-lg"
        src="https://www.youtube.com/embed/J1MNjjtDAqM"
        title="User Guide Video"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        ></iframe>
      </div>
    </div>
  );
};

export default Guide;
