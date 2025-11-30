from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier, plot_tree
from sklearn.model_selection import train_test_split
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import os
from DecisionTree import DecisionTreeClassifierScratch
# from LightGBM_fromScratch import LightGBM_fromScratch
# from SVM_fromScratch import SVC_CVXOPT
from lightgbm import LGBMClassifier
from sklearn.svm import SVC
import xgboost as xgb
# from selected_features import get_data_for_patient, get_data_for_doctor

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})  # Restrict to frontend origin

# Create static directory
os.makedirs("static", exist_ok=True)

# Define feature sets
PATIENT_FEATURES = [
    "Age", "Gender", "BMI", "Smoking", "AlcoholConsumption", "PhysicalActivity",
    "FamilyHistoryDiabetes", "GestationalDiabetes", "PolycysticOvarySyndrome",
    "PreviousPreDiabetes", "Hypertension", "AntihypertensiveMedications",
    "Statins", "AntidiabeticMedications", "FrequentUrination", "ExcessiveThirst",
    "UnexplainedWeightLoss", "BlurredVision", "SlowHealingSores", "TinglingHandsFeet",
    "HeavyMetalsExposure", "OccupationalExposureChemicals", "WaterQuality"
]

DOCTOR_FEATURES = PATIENT_FEATURES + [
    "SystolicBP", "DiastolicBP", "FastingBloodSugar", "HbA1c", "SerumCreatinine",
    "BUNLevels", "CholesterolTotal", "CholesterolLDL", "CholesterolHDL", "CholesterolTriglycerides"
]

# Numerical feature constraints
NUMERICAL_CONSTRAINTS = {
    "Age": (0, 100),
    "BMI": (10, 50),
    "AlcoholConsumption": (0, 50),
    "PhysicalActivity": (0, 50),
    "SystolicBP": (60, 300),
    "DiastolicBP": (40, 190),
    "FastingBloodSugar": (60, 250),
    "HbA1c": (4, 10),
    "SerumCreatinine": (0.4, 5),
    "BUNLevels": (5, 50),
    "CholesterolTotal": (150, 300),
    "CholesterolLDL": (50, 200),
    "CholesterolHDL": (20, 100),
    "CholesterolTriglycerides": (50, 400)
}

# Load dataset
df = pd.read_csv("data/diabetes_data.csv")  # Replace with actual dataset

df_patient = df[PATIENT_FEATURES + ["Diagnosis"]]
df_doctor = df[DOCTOR_FEATURES + ["Diagnosis"]]

X_patient = df_patient.drop("Diagnosis", axis=1, errors='ignore')
y_patient = df_patient.get("Diagnosis")
X_doctor = df_doctor.drop("Diagnosis", axis=1, errors='ignore')
y_doctor = df_doctor.get("Diagnosis")

# Initialize and fit scalers
scaler_patient = StandardScaler()
scaler_doctor = StandardScaler()
if not X_patient.empty:
    scaler_patient.fit(X_patient.select_dtypes(include=[np.number]))
if not X_doctor.empty:
    scaler_doctor.fit(X_doctor.select_dtypes(include=[np.number]))

# Load all 16 pre-trained models

dt_sklearn_patient = joblib.load("models/model_DT_sklearn_patient.pkl")
dt_sklearn_doctor = joblib.load("models/model_DT_sklearn_doctor.pkl")
dt_scratch_patient = joblib.load("models/model_DT_scratch_patient.pkl")
dt_scratch_doctor = joblib.load("models/model_DT_scratch_doctor.pkl")
svm_sklearn_patient = joblib.load("models/model_SVM_sklearn_patient.pkl")
svm_sklearn_doctor = joblib.load("models/model_SVM_sklearn_doctor.pkl")
svm_scratch_patient = joblib.load("models/model_SVM_scratch_patient.pkl")
svm_scratch_doctor = joblib.load("models/model_SVM_scratch_doctor.pkl")
lgbm_library_patient = joblib.load("models/model_LGBM_library_patient.pkl")
lgbm_library_doctor = joblib.load("models/model_LGBM_library_doctor.pkl")
lgbm_scratch_patient = joblib.load("models/model_LGBM_scratch_patient.pkl")
lgbm_scratch_doctor = joblib.load("models/model_LGBM_scratch_doctor.pkl")
xgb_library_patient = joblib.load("models/model_XGB_library_patient.pkl")
xgb_library_doctor = joblib.load("models/model_XGB_library_doctor.pkl")

xgb_scratch_patient = joblib.load("models/model_XGB_library_patient.pkl")
xgb_scratch_doctor = joblib.load("models/model_XGB_library_doctor.pkl")
# xgb_scratch_patient = joblib.load("models/model_XGB_scratch_patient.pkl")
# xgb_scratch_doctor = joblib.load("models/model_XGB_scratch_doctor.pkl")

def preprocess_features(data, features_list, scaler, X_template):
    try:
        # Validate required fields
        if not all(field in data for field in features_list):
            return None, {"error": "Missing required fields"}
        
        # Convert to DataFrame
        input_data = pd.DataFrame([data], columns=features_list)
        
        # Map Gender and WaterQuality if provided as strings
        if "Gender" in input_data:
            gender_map = {"Male": 0, "Female": 1, "0": 0, "1": 1}
            input_data["Gender"] = input_data["Gender"].map(gender_map)
            if input_data["Gender"].isna().any():
                return None, {"error": "Invalid Gender value"}
        
        if "WaterQuality" in input_data:
            water_quality_map = {"Good": 0, "Bad": 1, "0": 0, "1": 1}
            input_data["WaterQuality"] = input_data["WaterQuality"].map(water_quality_map)
            if input_data["WaterQuality"].isna().any():
                return None, {"error": "Invalid WaterQuality value"}
        
        # Process AlcoholConsumption (divide by 10)
        if "AlcoholConsumption" in input_data:
            input_data["AlcoholConsumption"] = pd.to_numeric(input_data["AlcoholConsumption"], errors='coerce') / 10
            if input_data["AlcoholConsumption"].isna().any():
                return None, {"error": "Invalid AlcoholConsumption value"}
        
        # Convert and validate numerical features
        numerical_cols = [col for col in features_list if col in NUMERICAL_CONSTRAINTS]
        for col in numerical_cols:
            if col in input_data:
                input_data[col] = pd.to_numeric(input_data[col], errors='coerce')
                if input_data[col].isna().any():
                    return None, {"error": f"Invalid {col} value"}
                min_val, max_val = NUMERICAL_CONSTRAINTS[col]
                if (input_data[col] < min_val).any() or (input_data[col] > max_val).any():
                    return None, {"error": f"{col} out of range ({min_val}-{max_val})"}
        
        # Treat other categorical features as pre-encoded (0/1)
        categorical_cols = [col for col in features_list if col not in numerical_cols and col not in ["Gender", "WaterQuality"]]
        for col in categorical_cols:
            input_data[col] = pd.to_numeric(input_data[col], errors='coerce')
            if input_data[col].isna().any() or (~input_data[col].isin([0, 1])).any():
                return None, {"error": f"Invalid {col} value, must be 0 or 1"}
        
        # Ensure all expected columns are present
        if not X_template.empty:
            for col in X_template.columns:
                if col not in input_data:
                    input_data[col] = 0  # Fill missing columns with 0
        
        # Scale numerical features
        if not X_template.empty:
            numerical_data = input_data.select_dtypes(include=[np.number])
            if not numerical_data.empty:
                input_data[numerical_data.columns] = scaler.transform(numerical_data)
        
        return input_data.values, None
    except Exception as e:
        return None, {"error": f"Preprocessing error: {str(e)}"}

@app.route("/predictPatient", methods=["POST"])
def predict_patient():
    try:
        data = request.get_json()
        model_type = data.get("model", "svm")
        patient_ver = True  # Patient endpoint
        
        # Preprocess features
        features, error = preprocess_features(data, PATIENT_FEATURES, scaler_patient, X_patient)
        if error:
            return jsonify(error), 400
        
        # Select model
        if model_type == "svm":
            model = svm_sklearn_patient
        elif model_type == "decisionTree":
            model = dt_sklearn_patient
            if "max_depth" in data:
                max_depth = int(data.get("max_depth", 4))
                model = DecisionTreeClassifier(max_depth=max_depth)
                if not X_patient.empty and not y_patient.empty:
                    X_scaled = scaler_patient.fit_transform(X_patient.select_dtypes(include=[np.number]))
                    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y_patient, test_size=0.2, random_state=42)
                    model.fit(X_train, y_train)
                    # Save tree visualization
                    plt.figure(figsize=(12, 6))
                    plot_tree(model, feature_names=X_patient.columns, class_names=["Normal", "Diabetic"], filled=True)
                    plt.savefig("static/tree_patient.png")
                    plt.close()
                    # Train scratch model
                    dt_model_scratch = dt_scratch_patient
                    dt_model_scratch.fit(X_train, y_train)
                    dt_model_scratch.plot_tree(filename='static/DecisionTreeScratch_patient.png', class_names=['Normal', 'Diabetic'])
        elif model_type == "svm_scratch":
            model = svm_scratch_patient
        elif model_type == "LGBM":
            model = lgbm_library_patient
        elif model_type == "LGBM_scratch":
            model = lgbm_scratch_patient
        elif model_type == "XGB":
            model = xgb_library_patient
        elif model_type == "XGB_scratch":
            model = xgb_scratch_patient
        else:
            return jsonify({"error": "Invalid model type"}), 400
        
        # Predict
        prediction = model.predict(features)[0]
        return jsonify({"prediction": int(prediction)})
    except ValueError:
        return jsonify({"error": "Invalid input: Numerical features must be numeric"}), 400
    except Exception as e:
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@app.route("/predictDoctor", methods=["POST"])
def predict_doctor():
    try:
        data = request.get_json()
        model_type = data.get("model", "svm")
        patient_ver = False  # Doctor endpoint
        
        # Preprocess features
        features, error = preprocess_features(data, DOCTOR_FEATURES, scaler_doctor, X_doctor)
        if error:
            return jsonify(error), 400
        
        # Select model
        if model_type == "svm":
            model = svm_sklearn_doctor
        elif model_type == "decisionTree":
            model = dt_sklearn_doctor
            if "max_depth" in data:
                max_depth = int(data.get("max_depth", 4))
                model = DecisionTreeClassifier(max_depth=max_depth)
                if not X_doctor.empty and not y_doctor.empty:
                    X_scaled = scaler_doctor.fit_transform(X_doctor.select_dtypes(include=[np.number]))
                    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y_doctor, test_size=0.2, random_state=42)
                    model.fit(X_train, y_train)
                    # Save tree visualization
                    plt.figure(figsize=(12, 6))
                    plot_tree(model, feature_names=X_doctor.columns, class_names=["Normal", "Diabetic"], filled=True)
                    plt.savefig("static/tree_doctor.png")
                    plt.close()
                    # Train scratch model
                    dt_model_scratch = dt_scratch_doctor
                    dt_model_scratch.fit(X_train, y_train)
                    dt_model_scratch.plot_tree(filename='static/DecisionTreeScratch_doctor.png', class_names=['Normal', 'Diabetic'])
        elif model_type == "svm_scratch":
            model = svm_scratch_doctor
        elif model_type == "LGBM":
            model = lgbm_library_doctor
        elif model_type == "LGBM_scratch":
            model = lgbm_scratch_doctor
        elif model_type == "XGB":
            model = xgb_library_doctor
        elif model_type == "XGB_scratch":
            model = xgb_scratch_doctor
        else:
            return jsonify({"error": "Invalid model type"}), 400
        
        # Predict
        prediction = model.predict(features)[0]
        return jsonify({"prediction": int(prediction)})
    except ValueError:
        return jsonify({"error": "Invalid input: Numerical features must be numeric"}), 400
    except Exception as e:
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@app.route("/tree_image")
def tree_image():
    return send_from_directory(os.path.join(app.root_path, 'static'), 'tree_doctor.png')

@app.route("/DecisionTreeScratch_image")
def DecisionTreeScratch_image():
    return send_from_directory(os.path.join(app.root_path, 'static'), 'DecisionTreeScratch_doctor.png')

@app.route("/svm_plot")
def svm_plot():
    return send_from_directory(os.path.join(app.root_path, 'static'), 'svm_doctor.png')

@app.route("/")
def home():
    return "Flask backend is running!"

if __name__ == "__main__":
    app.run(debug=False, host="0.0.0.0", port=5000)