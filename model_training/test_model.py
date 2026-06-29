import joblib
import joblib

model = joblib.load("best_model.pkl")
data = joblib.load("best_model.pkl")
print("Model loaded successfully")
print("Model type:", type(model))




print("Type:", type(data))
print("Keys:", data.keys())