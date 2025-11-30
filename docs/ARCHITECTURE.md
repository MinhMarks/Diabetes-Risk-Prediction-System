# System Architecture

## Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Patient   │  │   Doctor    │  │   Model Comparison      │  │
│  │   Portal    │  │   Portal    │  │   Dashboard             │  │
│  │ (23 fields) │  │ (33 fields) │  │                         │  │
│  └──────┬──────┘  └──────┬──────┘  └───────────┬─────────────┘  │
└─────────┼────────────────┼─────────────────────┼────────────────┘
          │                │                     │
          ▼                ▼                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    REST API (Flask)                              │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  /predictPatient  │  /predictDoctor  │  /tree_image     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│  ┌───────────────────────────┼───────────────────────────────┐  │
│  │              Model Selection Layer                         │  │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐         │  │
│  │  │   SVM   │ │   DT    │ │  LGBM   │ │   XGB   │         │  │
│  │  │sklearn/ │ │sklearn/ │ │library/ │ │library/ │         │  │
│  │  │scratch  │ │scratch  │ │scratch  │ │scratch  │         │  │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘         │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AI Advice Service (Port 5001)                 │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Grok API Integration for Health Recommendations         │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Prediction Flow
```
User Input → Preprocessing → Feature Scaling → Model Prediction → Result + AI Advice
```

### Feature Sets

**Patient Features (23):**
- Demographics: Age, Gender, BMI
- Lifestyle: Smoking, Alcohol, Physical Activity
- Medical History: Family History, Previous Conditions
- Symptoms: Urination, Thirst, Weight Loss, Vision, etc.
- Environmental: Chemical Exposure, Water Quality

**Doctor Features (33):**
- All Patient Features +
- Clinical Measurements:
  - Blood Pressure (Systolic/Diastolic)
  - Blood Sugar (Fasting, HbA1c)
  - Kidney Function (Creatinine, BUN)
  - Lipid Profile (Total, LDL, HDL, Triglycerides)

## Model Architecture

### Decision Tree (Scratch)
```
                    [Root Node]
                   /           \
            [Internal]      [Internal]
            /      \        /       \
        [Leaf]  [Leaf]  [Leaf]   [Leaf]
```
- Criterion: Gini/Entropy
- Pruning: max_depth, min_samples_split, min_samples_leaf

### SVM (Scratch)
```
Dual Problem:
max Σαᵢ - ½ΣΣ αᵢαⱼyᵢyⱼK(xᵢ,xⱼ)
s.t. Σαᵢyᵢ = 0, 0 ≤ αᵢ ≤ C

Solved using CVXOPT QP solver
```

### LightGBM (Scratch)
```
Iteration 1: Tree₁ → Update predictions
Iteration 2: Tree₂ → Update predictions
...
Iteration n: Treeₙ → Final predictions

Each tree fits negative gradients of loss function
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/predictPatient` | POST | Prediction for general users |
| `/predictDoctor` | POST | Prediction for healthcare professionals |
| `/tree_image` | GET | Decision tree visualization |
| `/DecisionTreeScratch_image` | GET | Custom DT visualization |
| `/api/get-advice` | POST | AI-powered health advice |

## Technology Stack

### Backend
- **Framework**: Flask + Flask-CORS
- **ML Libraries**: NumPy, Pandas, Scikit-learn
- **Optimization**: CVXOPT (QP solver for SVM)
- **Boosting**: XGBoost, LightGBM
- **AI**: OpenAI SDK (Grok API)

### Frontend
- **Framework**: React 19
- **Routing**: React Router v7
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **Charts**: Recharts
- **State**: React Hooks
