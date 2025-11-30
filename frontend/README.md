# Frontend - Diabetes Prediction UI

Modern React application providing dual interfaces for diabetes risk assessment.

## Features

### User Interfaces
- **Patient Portal**: Simplified 23-field questionnaire for general users
- **Doctor Portal**: Comprehensive 33-field form with clinical measurements
- **Model Comparison**: Interactive dashboard comparing all ML models
- **History Tracking**: View and analyze past predictions

### Technical Highlights
- React 19 with functional components and hooks
- React Router v7 for navigation
- Tailwind CSS for responsive styling
- Framer Motion for smooth animations
- Recharts for data visualization
- ReactMarkdown for AI advice rendering

## Project Structure

```
frontend/src/
├── pages/
│   ├── PredictPatient.js    # Patient prediction form
│   ├── PredictDoctor.js     # Doctor prediction form
│   ├── Comparison.js        # Model comparison dashboard
│   ├── UserHistory.js       # Prediction history
│   ├── Theory.js            # ML algorithm explanations
│   └── ...
├── components/
│   ├── Navbar.jsx           # Navigation bar
│   ├── Footer.jsx           # Footer component
│   └── ui/                  # Reusable UI components
├── utils/
│   ├── predictionHistory.js # Local storage management
│   └── authLocal.js         # Authentication utilities
└── App.js                   # Main app with routing
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## Environment

The frontend expects the backend to be running on:
- Main API: `http://localhost:5000`
- Advice API: `http://localhost:5001`

## Key Dependencies

- `react`: ^19.1.0
- `react-router-dom`: ^7.6.0
- `tailwindcss`: ^3.4.17
- `framer-motion`: ^12.11.0
- `recharts`: ^2.15.3
- `react-markdown`: For rendering AI advice
