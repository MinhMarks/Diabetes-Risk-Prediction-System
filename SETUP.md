# Setup Guide - Hướng Dẫn Cài Đặt

## Prerequisites - Yêu Cầu

- Python 3.9 or higher
- Node.js 18 or higher
- Git
- pip (Python package manager)
- npm (Node package manager)

## Backend Setup - Cài Đặt Backend

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Setup Environment Variables
```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your xAI API key
# XAI_API_KEY=your_api_key_here
```

### 5. Run Backend Server
```bash
# Main API (port 5000)
python app.py

# In another terminal, run advice service (port 5001)
python advice.py
```

**Expected Output:**
```
 * Running on http://0.0.0.0:5000
 * WARNING: This is a development server. Do not use it in production.
```

## Frontend Setup - Cài Đặt Frontend

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

## Verification - Kiểm Tra

### Backend API
```bash
# Test main API
curl http://localhost:5000/

# Expected response: "Flask backend is running!"
```

### Frontend
Open browser and navigate to: `http://localhost:3000`

You should see the Diabetes Prediction System homepage.

## Troubleshooting - Khắc Phục Sự Cố

### Python Issues

**Issue: `python` command not found**
```bash
# Try using python3 instead
python3 -m venv venv
```

**Issue: Module not found errors**
```bash
# Make sure virtual environment is activated
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate

# Then reinstall dependencies
pip install -r requirements.txt
```

### Node Issues

**Issue: `npm` command not found**
- Download and install Node.js from https://nodejs.org/

**Issue: Port 3000 already in use**
```bash
# Kill process on port 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9
```

### API Connection Issues

**Issue: Frontend can't connect to backend**
- Ensure backend is running on port 5000
- Check CORS settings in `backend/app.py`
- Verify frontend is trying to connect to `http://localhost:5000`

**Issue: AI Advice not working**
- Verify `XAI_API_KEY` is set in `.env`
- Check that `advice.py` is running on port 5001
- Verify API key is valid

## Production Deployment - Triển Khai Production

### Backend
```bash
# Use production WSGI server (e.g., Gunicorn)
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend
```bash
# Build for production
npm run build

# Deploy the 'build' folder to your hosting service
```

## Environment Variables - Biến Môi Trường

Create `.env` file in backend directory:

```env
# xAI API Configuration
XAI_API_KEY=your_xai_api_key_here

# Flask Configuration
FLASK_ENV=production
FLASK_DEBUG=False

# Server Configuration
BACKEND_PORT=5000
ADVICE_PORT=5001
FRONTEND_URL=http://localhost:3000
```

## Next Steps - Bước Tiếp Theo

1. Read the main [README.md](README.md) for project overview
2. Check [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system design
3. Review [docs/ML_ALGORITHMS.md](docs/ML_ALGORITHMS.md) for algorithm details
4. Explore the codebase and try making predictions!

## Getting Help - Nhận Trợ Giúp

- Check existing [GitHub Issues](https://github.com/MinhMarks/Diabetes-Risk-Prediction-System/issues)
- Read [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines
- Open a new issue if you encounter problems
