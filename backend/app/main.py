from app.explainability import explain_prediction
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import engine, Base, get_db
from app import models, schemas
import joblib
import pandas as pd
from pathlib import Path
MODEL_PATH = Path(__file__).resolve().parent / "student_risk_model.pkl"

saved_model = joblib.load(MODEL_PATH)

risk_model = saved_model["model"]
model_features = saved_model["features"]

# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI
app = FastAPI(
    title="Student Success AI",
    description="Student Performance Monitoring and Early Intervention System",
    version="1.0.0"
)


# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://student-success-ai-gamma.vercel.app"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Home route
@app.get("/")
def home():
    return {
        "message": "Student Success AI Backend is running!"
    }


# Health check
@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "database": "connected"
    }


# Add a student
@app.post("/api/students", response_model=schemas.StudentResponse)
def create_student(
    student: schemas.StudentCreate,
    db: Session = Depends(get_db)
):
    existing_student = db.query(models.Student).filter(
        models.Student.student_id == student.student_id
    ).first()

    if existing_student:
        raise HTTPException(
            status_code=409,
            detail="Student ID already exists"
        )

    new_student = models.Student(**student.model_dump())

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return new_student


# Get all students
@app.get("/api/students", response_model=list[schemas.StudentResponse])
def get_students(db: Session = Depends(get_db)):
    return db.query(models.Student).all()


# Get one student
@app.get("/api/students/{student_id}", response_model=schemas.StudentResponse)
def get_student(student_id: str, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(
        models.Student.student_id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student


# Update student
@app.put("/api/students/{student_id}", response_model=schemas.StudentResponse)
def update_student(
    student_id: str,
    student_data: schemas.StudentUpdate,
    db: Session = Depends(get_db)
):
    student = db.query(models.Student).filter(
        models.Student.student_id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    updates = student_data.model_dump(exclude_unset=True)

    for key, value in updates.items():
        setattr(student, key, value)

    db.commit()
    db.refresh(student)

    return student


# Delete student
@app.delete("/api/students/{student_id}")
def delete_student(student_id: str, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(
        models.Student.student_id == student_id
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    db.delete(student)
    db.commit()

    return {
        "message": "Student deleted successfully"
    }
@app.post(
    "/api/predict-risk",
    response_model=schemas.StudentPredictionResponse
)
def predict_student_risk(data: schemas.StudentPredictionInput):

    input_data = pd.DataFrame(
        [data.model_dump()],
        columns=model_features
    )

    prediction = risk_model.predict(input_data)[0]

    probabilities = risk_model.predict_proba(input_data)[0]

    probability_result = {
        category: round(float(probability) * 100, 2)
        for category, probability in zip(
            risk_model.classes_,
            probabilities
        )
    }

    return {
        "predicted_risk": prediction,
        "probabilities": probability_result
    }
@app.post("/api/explain-risk")
def explain_student_risk(data: schemas.StudentPredictionInput):

    input_data = data.model_dump()

    explanations = explain_prediction(input_data)

    return {
        "explanations": explanations
    }