# 🩺 Hệ Thống Dự Đoán Nguy Cơ Tiểu Đường

Ứng dụng machine learning full-stack để đánh giá nguy cơ tiểu đường, với **các thuật toán ML được implement từ đầu** kết hợp với các thư viện tiêu chuẩn. Hệ thống cung cấp hai giao diện riêng cho chuyên gia y tế và người dùng bình thường.

![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)
![React](https://img.shields.io/badge/React-19.1-61DAFB.svg)
![Flask](https://img.shields.io/badge/Flask-REST%20API-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

**[📖 English Version](README.md)** | **[🇻🇳 Phiên Bản Tiếng Việt](README_VI.md)**

## 🌟 Điểm Nổi Bật

### Năng Lực Machine Learning
- **4 thuật toán ML được implement từ đầu** (không dùng sklearn core logic):
  - Decision Tree với Gini/Entropy, pruning, và visualization
  - Support Vector Machine sử dụng CVXOPT quadratic programming
  - LightGBM với histogram-based gradient boosting
  - XGBoost gradient boosting (scratch implementation)
- **So sánh song song** với sklearn/library implementations
- **16 mô hình được train** cho tất cả algorithm × implementation × user-type combinations

### Kỹ Năng Phát Triển Phần Mềm
- **RESTful API** với Flask backend
- **React 19 hiện đại** với Tailwind CSS
- **Hai giao diện người dùng**: Bác sĩ (33 features) vs Bệnh nhân (23 features)
- **AI-powered health advice** qua Grok API integration
- **Data visualization** với Recharts và decision tree plots

## 📊 Hiệu Suất Mô Hình

| Mô Hình | Accuracy | Precision | Recall | F1 Score | Thời Gian Train |
|---------|----------|-----------|--------|----------|-----------------|
| XGBoost (Library) | 96.8% | 100% | 92.0% | 95.8% | 0.30s |
| XGBoost (Scratch) | 97.3% | 100% | 93.3% | 96.5% | 101s |
| Decision Tree (sklearn) | 95.2% | 98.5% | 89.3% | 93.7% | 0.03s |
| Decision Tree (Scratch) | 95.7% | 98.5% | 90.6% | 94.4% | 3.8s |
| LightGBM | 96.8% | 100% | 92.0% | 95.8% | 0.0004s |
| SVM (sklearn) | 86.7% | 87.9% | 77.3% | 82.2% | 0.10s |
| SVM (Scratch/CVXOPT) | 88.3% | 88.4% | 81.3% | 84.7% | 1.45s |

## 🏗️ Cấu Trúc Dự Án

```
diabetes-prediction/
├── backend/
│   ├── ml_algorithms/           # ML implementations được refactor
│   │   ├── decision_tree.py     # Decision Tree với documentation đầy đủ
│   │   ├── svm.py               # SVM sử dụng CVXOPT
│   │   └── lightgbm.py          # Histogram-based gradient boosting
│   ├── DecisionTree.py          # Decision Tree implementation gốc
│   ├── SVM_fromScratch.py       # SVM implementation gốc
│   ├── LightGBM_fromScratch.py  # LightGBM implementation gốc
│   ├── models/                  # 16 mô hình được train (.pkl)
│   ├── data/                    # Dataset
│   ├── app.py                   # Main Flask API (port 5000)
│   ├── advice.py                # AI health advice service (port 5001)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/               # React pages
│   │   │   ├── PredictPatient.js
│   │   │   ├── PredictDoctor.js
│   │   │   ├── Comparison.js    # Model comparison dashboard
│   │   │   └── ...
│   │   ├── components/          # Reusable UI components
│   │   └── utils/               # Helper functions
│   └── package.json
├── docs/
│   ├── ARCHITECTURE.md          # Tài liệu kiến trúc hệ thống
│   └── ML_ALGORITHMS.md         # Giải thích chi tiết thuật toán ML
└── README.md
```

## 🔬 Sâu Vào Chi Tiết Kỹ Thuật

### Decision Tree (Từ Đầu)
- Hỗ trợ tiêu chí **Gini impurity** và **Entropy**
- Implements **pre-pruning**: max_depth, min_samples_split, min_samples_leaf
- **Best-first leaf splitting** với max_leaf_nodes constraint
- **Class weighting** cho dữ liệu không cân bằng
- **Custom tree visualization** sử dụng matplotlib

```python
# Ví dụ sử dụng
from ml_algorithms import DecisionTreeClassifierScratch

model = DecisionTreeClassifierScratch(
    criterion="gini",
    max_depth=10,
    min_samples_split=5,
    class_weight="balanced"
)
model.fit(X_train, y_train)
model.plot_tree(class_names=['Bình Thường', 'Tiểu Đường'])
```

### SVM (Từ Đầu với CVXOPT)
- Giải quyết **dual optimization problem** sử dụng quadratic programming
- Hỗ trợ **RBF, Linear, và Polynomial kernels**
- Implements **soft-margin SVM** với C parameter
- Trích xuất **support vectors** để giải thích

### LightGBM (Từ Đầu)
- **Histogram-based** gradient boosting để tối ưu hiệu suất
- **Leaf-wise tree growth** strategy
- Binary classification với **log loss** optimization
- Custom binning cho continuous features

## 🚀 Bắt Đầu

### Yêu Cầu
- Python 3.9+
- Node.js 18+

### Setup Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python app.py          # Chạy trên port 5000
python advice.py       # AI advice service trên port 5001
```

### Setup Frontend
```bash
cd frontend
npm install
npm start              # Chạy trên port 3000
```

## 🎯 Tính Năng

### Cho Bệnh Nhân (23 input features)
- Bảng câu hỏi sức khỏe đơn giản
- Đánh giá nguy cơ dễ hiểu
- Lời khuyên sức khỏe được cá nhân hóa từ AI
- Theo dõi lịch sử dự đoán

### Cho Bác Sĩ (33 input features)
- Các phép đo lâm sàng (Huyết áp, HbA1c, Cholesterol, v.v.)
- So sánh chi tiết các mô hình
- Visualization decision tree
- Hỗ trợ chẩn đoán chuyên nghiệp

## 🛠️ Tech Stack

**Backend:**
- Flask + Flask-CORS
- NumPy, Pandas, Scikit-learn
- CVXOPT (cho SVM optimization)
- XGBoost, LightGBM
- OpenAI SDK (Grok API)

**Frontend:**
- React 19 + React Router
- Tailwind CSS + Framer Motion
- Recharts (data visualization)
- React Image Gallery

## 📈 Dự Án Này Thể Hiện Gì

1. **Hiểu Biết Sâu Về ML**: Implement thuật toán từ đầu chứng tỏ nắm vững toán học cơ bản
2. **Kiến Trúc Phần Mềm**: Tách biệt rõ ràng, thiết kế RESTful API
3. **Full-Stack Development**: Từ ML models đến user interface
4. **User-Centric Design**: Hai giao diện cho các nhóm người dùng khác nhau
5. **AI Integration**: Tích hợp LLM API hiện đại để nâng cao trải nghiệm

## 📝 License

MIT License - Tự do sử dụng cho mục đích học tập và tham khảo.

## 👤 Tác Giả

[Tên Của Bạn]
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)

---

⭐ Nếu thấy dự án này hữu ích, vui lòng cho một star!
