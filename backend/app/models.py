from sqlalchemy import Column, Integer, String, Float
from app.database import Base


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    attendance = Column(Float, default=0.0)
    score = Column(Float, default=0.0)
    risk = Column(String, default="Unknown")