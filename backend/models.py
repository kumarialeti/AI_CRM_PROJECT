from sqlalchemy import Column, Integer, String, Text, DateTime, Date, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base
from datetime import datetime

class Doctor(Base):
    __tablename__ = "doctors"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    specialty = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    
    interactions = relationship("Interaction", back_populates="doctor")
    follow_ups = relationship("FollowUp", back_populates="doctor")

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    date = Column(DateTime, default=datetime.utcnow)
    discussion_topic = Column(Text)
    medicines_discussed = Column(String)
    notes = Column(Text)
    
    doctor = relationship("Doctor", back_populates="interactions")

class FollowUp(Base):
    __tablename__ = "follow_ups"
    
    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"))
    scheduled_date = Column(Date)
    reason = Column(Text)
    status = Column(String, default="Pending") # Pending, Completed
    
    doctor = relationship("Doctor", back_populates="follow_ups")
