
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional


# Data received when adding a student
class StudentCreate(BaseModel):
    student_id: str
    name: str
    attendance: float = Field(ge=0, le=100)
    score: float = Field(ge=0, le=100)
    risk: str = "Unknown"


# Data used when updating a student
class StudentUpdate(BaseModel):
    name: Optional[str] = None
    attendance: Optional[float] = Field(default=None, ge=0, le=100)
    score: Optional[float] = Field(default=None, ge=0, le=100)
    risk: Optional[str] = None


# Data returned by the backend
class StudentResponse(BaseModel):
    id: int
    student_id: str
    name: str
    attendance: float
    score: float
    risk: str

    model_config = ConfigDict(from_attributes=True)
class StudentPredictionInput(BaseModel):
    G1: float = Field(ge=0, le=20)
    G2: float = Field(ge=0, le=20)
    absences: int = Field(ge=0)
    studytime: int = Field(ge=1, le=4)
    failures: int = Field(ge=0, le=4)
    age: int = Field(ge=15, le=22)


class StudentPredictionResponse(BaseModel):
    predicted_risk: str
    probabilities: dict[str, float]