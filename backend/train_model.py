import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn import svm
from sklearn.tree import DecisionTreeClassifier, plot_tree
from sklearn.preprocessing import StandardScaler

import matplotlib
matplotlib.use('Agg')  # Sử dụng backend không GUI
import matplotlib.pyplot as plt
import joblib
import os

# Load dataset (ví dụ dùng Pima Indians Diabetes Dataset)
df = pd.read_csv("https://raw.githubusercontent.com/plotly/datasets/master/diabetes.csv")

X = df.drop("Outcome", axis=1)
y = df["Outcome"]

# (Optional) Nâng cấp thành nhiều cấp độ nếu bạn muốn chia thành 3 mức độ
# y = y.replace({1: 2})  # ví dụ đơn giản, nâng cấp mức dự đoán

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

# Huấn luyện SVM
svm_model = svm.SVC(probability=True)
svm_model.fit(X_train, y_train)
joblib.dump(svm_model, "models/svm_model.pkl")

# Huấn luyện Decision Tree
dt_model = DecisionTreeClassifier(max_depth=4)
dt_model.fit(X_train, y_train)
joblib.dump(dt_model, "models/dt_model.pkl")

# Lưu ảnh cây quyết định
plt.figure(figsize=(12, 6))
plot_tree(dt_model, feature_names=X.columns, class_names=["Normal", "Diabetic"], filled=True)
plt.savefig("static/tree.png")

# Tạo ảnh đơn giản minh họa SVM (fake vì không thể vẽ đúng được nhiều chiều)
plt.figure()
plt.title("SVM distribution (illustrative)")
plt.hist(X_scaled[:, 1], bins=20, color='skyblue')
plt.savefig("static/svm.png")

print("✅ Models trained and images saved.")
