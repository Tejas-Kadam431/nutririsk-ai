# NutriRisk AI

NutriRisk AI is a full-stack packaged food health-risk analyzer. It helps users understand packaged food nutrition labels by predicting health-risk level from nutrition values.

Users can either upload a nutrition label image or manually enter nutrition values. The system extracts nutrition data using OCR, sends it to a machine learning model, predicts the risk level, and explains the major nutrients contributing to the prediction.

## Features

- Upload nutrition label images
- Extract nutrition values using OCR
- Manually enter nutrition values
- Predict packaged food health-risk level
- Show model confidence
- Display top nutrient contributors
- Generate nutrition analysis
- Provide health summary
- Give food-choice recommendations
- Store product nutrition data
- View product analytics

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Zod
- CORS
- Helmet
- Morgan

### Machine Learning Service

- Python
- FastAPI
- EasyOCR
- XGBoost
- scikit-learn
- Pandas
- NumPy
- Joblib

## How It Works

1. The user uploads a nutrition label or enters nutrition values manually.
2. OCR extracts nutrition data from the uploaded label image.
3. The nutrition values are sent to the backend API.
4. The backend communicates with the FastAPI machine learning service.
5. The XGBoost model predicts the food risk level.
6. The app displays the risk level, confidence, nutrition analysis, top contributors, summary, and recommendations.

## Risk Classes

The model predicts one of three risk classes:

- Low Risk
- Medium Risk
- High Risk

## Model Input Features

The model uses nutrition values per 100g:

- Energy
- Sugar
- Fat
- Saturated fat
- Sodium
- Fiber
- Protein

## API Overview

### Backend

```txt
GET  /health
POST /api/analyze
POST /api/products
GET  /api/products
GET  /api/products/analytics
```

### ML Service

```txt
GET  /
POST /ocr
POST /predict
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/nutririsk-ai.git
cd nutririsk-ai
```

### 2. Install frontend dependencies

Go to your frontend folder and run:

```bash
npm install
npm run dev
```

Frontend usually runs on:

```txt
http://localhost:5173
```

### 3. Install backend dependencies

Go to your backend folder and run:

```bash
npm install
npm run dev
```

Backend usually runs on:

```txt
http://localhost:5000
```

Example backend environment variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nutririsk_ai
CORS_ORIGIN=http://localhost:5173
ML_SERVICE_URL=http://127.0.0.1:8000/predict
```

### 4. Install ML service dependencies

Go to your machine learning service folder and run:

```bash
python -m venv .venv
```

Activate virtual environment:

```bash
# Windows
.venv\Scripts\activate
```

```bash
# macOS/Linux
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run FastAPI service:

```bash
uvicorn main:app --reload --port 8000
```

ML service usually runs on:

```txt
http://127.0.0.1:8000
```

## Environment Variables

Frontend:

```env
VITE_API_URL=http://localhost:5000/api
```

Backend:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/nutririsk_ai
CORS_ORIGIN=http://localhost:5173
ML_SERVICE_URL=http://127.0.0.1:8000/predict
```

## Machine Learning Model

The machine learning model is trained to classify packaged food into health-risk categories based on nutrition values. The final prediction service uses an XGBoost classifier.

The trained model file is:

```txt
best_model.pkl
```

## Dataset Note

Large CSV dataset files are not included in the repository. Keep datasets locally or use external storage.

Examples of local-only dataset files:

```txt
openfoodfacts_cleaned.csv
solid_food_clean.csv
```

## Future Improvements

- Add user authentication
- Add barcode scanning
- Improve OCR accuracy
- Add ingredient-level risk analysis
- Add product comparison
- Add Docker support
- Deploy frontend, backend, and ML service

## Disclaimer

NutriRisk AI is built for educational and food-comparison purposes. It is not a medical diagnosis tool and should not be used as medical advice.
