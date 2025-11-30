# Backend - ML Prediction API

Flask-based REST API serving 16 pre-trained machine learning models for diabetes risk prediction.

## Architecture

```
backend/
├── app.py                    # Main API server (port 5000)
├── advice.py                 # AI health advice service (port 5001)
├── ml_algorithms/            # Custom ML implementations
│   ├── DecisionTree.py       # Decision Tree from scratch
│   ├── SVM_fromScratch.py    # SVM with CVXOPT
│   └── LightGBM_fromScratch.py
├── models/                   # 16 pre-trained models
│   ├── model_DT_sklearn_*.pkl
│   ├── model_DT_scratch_*.pkl
│   ├── model_SVM_sklearn_*.pkl
│   ├── model_SVM_scratch_*.pkl
│   ├── model_LGBM_*.pkl
│   └── model_XGB_*.pkl
├── data/
│   └── diabetes_data.csv
└── static/                   # Generated visualizations
```

## API Endpoints

### Prediction Endpoints

**POST /predictPatient**
- For general users (23 features)
- Body: `{ ...features, model: "svm|decisionTree|LGBM|XGB|svm_scratch|LGBM_scratch|XGB_scratch" }`

**POST /predictDoctor**
- For healthcare professionals (33 features)
- Includes clinical measurements (BP, HbA1c, Cholesterol, etc.)

### Visualization Endpoints

- `GET /tree_image` - Decision tree visualization
- `GET /DecisionTreeScratch_image` - Custom DT visualization
- `GET /svm_plot` - SVM decision boundary

## Model Selection

| Model Type | Library | Scratch |
|------------|---------|---------|
| Decision Tree | `decisionTree` | `decisionTree` (auto) |
| SVM | `svm` | `svm_scratch` |
| LightGBM | `LGBM` | `LGBM_scratch` |
| XGBoost | `XGB` | `XGB_scratch` |

## Running

```bash
# Install dependencies
pip install -r requirements.txt

# Start main API
python app.py

# Start advice service (separate terminal)
python advice.py
```
