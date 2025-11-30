import pandas as pd
from sklearn.preprocessing import StandardScaler

unused_feature_for_patient = ["Ethnicity", "SocioeconomicStatus", "EducationLevel", "DietQuality",
                            "SleepQuality", "FatigueLevels", "MedicalCheckupsFrequency", "HealthLiteracy",
                            "SystolicBP", "DiastolicBP", "FastingBloodSugar", "HbA1c", "SerumCreatinine", 
                            "BUNLevels", "CholesterolTotal", "CholesterolLDL", "CholesterolHDL", "CholesterolTriglycerides"]
usused_feature_for_doctor = ["Ethnicity", "SocioeconomicStatus", "EducationLevel", "DietQuality",
                            "SleepQuality", "FatigueLevels", "MedicalCheckupsFrequency", "HealthLiteracy"]

df = pd.read_csv("data/diabetes_data.csv")
df = df.drop(columns=["PatientID", "DoctorInCharge"], axis=1)

def get_data_for_patient():
    data_for_patient = df.drop(columns=unused_feature_for_patient, axis=1)
    X = data_for_patient.drop(columns=["Diagnosis"], axis=1)
    y = data_for_patient["Diagnosis"]
    list_features = data_for_patient.columns.tolist()
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # # randomly drop class 0 data, so the data is balanced
    # class_0_indices = y[y == 0].index
    # class_1_indices = y[y == 1].index
    # class_0_sample = class_0_indices.sample(n=len(class_1_indices), random_state=42)
    # balanced_indices = class_0_sample.union(class_1_indices)
    # X_patient_balanced = X[balanced_indices]
    # y_patient_balanced = y[balanced_indices]

    # return X_patient_balanced, y_patient_balanced, {list_features[i]: i for i in range(len(list_features))}
    
    return X_scaled, y, {list_features[i]: i for i in range(len(list_features))}

def get_data_for_doctor():
    data_for_doctor = df.drop(columns=usused_feature_for_doctor, axis=1)
    X = data_for_doctor.drop(columns=["Diagnosis"], axis=1)
    y = data_for_doctor["Diagnosis"]
    list_features = data_for_doctor.columns.tolist()
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # # randomly drop class 0 data, so the data is balanced
    # class_0_indices = y[y == 0].index
    # class_1_indices = y[y == 1].index
    # class_0_sample = class_0_indices.sample(n=len(class_1_indices), random_state=42)
    # balanced_indices = class_0_sample.union(class_1_indices)
    # X_patient_balanced = X[balanced_indices]
    # y_patient_balanced = y[balanced_indices]

    # return X_patient_balanced, y_patient_balanced, {list_features[i]: i for i in range(len(list_features))}

    return X_scaled, y, {list_features[i]: i for i in range(len(list_features))}


if __name__ == "__main__":
    X_patient, y_patient, feature_map_patient = get_data_for_patient()
    X_doctor, y_doctor, feature_map_doctor = get_data_for_doctor()
        
    print("Patient Data Shape:", X_patient.shape, y_patient.shape)
    print("Doctor Data Shape:", X_doctor.shape, y_doctor.shape)

    print("Number of class 0 in df:", (y_patient == 0).sum())
    print("Number of class 1 in df:", (y_patient == 1).sum())

    # randomly drop class 0 data, so the data is balanced
    class_0_indices = y_patient[y_patient == 0].index
    class_1_indices = y_patient[y_patient == 1].index
    class_0_sample = class_0_indices.sample(n=len(class_1_indices), random_state=42)
    balanced_indices = class_0_sample.union(class_1_indices)
    X_patient_balanced = X_patient[balanced_indices]
    y_patient_balanced = y_patient[balanced_indices]