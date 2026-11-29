
import pandas as pd
import joblib

from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# Define file paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "dataset" / "student-mat.csv"
MODEL_PATH = Path(__file__).resolve().parent / "student_risk_model.pkl"

# Load dataset
df = pd.read_csv(DATASET_PATH, sep=";")

# Create risk categories using final grades
def assign_risk(grade):
    if grade < 8:
        return "High"
    elif grade < 12:
        return "Medium"
    else:
        return "Low"

df["risk"] = df["G3"].apply(assign_risk)

# Select features for prediction
features = [
    "G1",
    "G2",
    "absences",
    "studytime",
    "failures",
    "age"
]

X = df[features]
y = df["risk"]

# Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Create the Random Forest model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42,
    class_weight="balanced"
)

# Train the model
model.fit(X_train, y_train)

# Evaluate the model
predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("Model training completed!")
print(f"Accuracy: {accuracy * 100:.2f}%")

print("\nClassification Report:")
print(classification_report(y_test, predictions, zero_division=0))

# Save trained model and feature information
joblib.dump(
    {
        "model": model,
        "features": features
    },
    MODEL_PATH
)

print(f"\nModel saved successfully at: {MODEL_PATH}")
