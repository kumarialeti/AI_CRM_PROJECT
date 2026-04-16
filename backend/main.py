from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime

import models, schemas, database
from agent.langgraph_setup import process_chat

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="AI-First CRM HCP Module")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/interactions", response_model=schemas.InteractionResponse)
def create_interaction(interaction: schemas.InteractionCreate, db: Session = Depends(database.get_db)):
    # Find or create doctor
    doctor = db.query(models.Doctor).filter(models.Doctor.name == interaction.doctor_name).first()
    if not doctor:
        doctor = models.Doctor(name=interaction.doctor_name)
        db.add(doctor)
        db.commit()
        db.refresh(doctor)
        
    db_interaction = models.Interaction(
        doctor_id=doctor.id,
        discussion_topic=interaction.discussion_topic,
        medicines_discussed=interaction.medicines_discussed,
        notes=interaction.notes,
        date=interaction.date or datetime.utcnow()
    )
    db.add(db_interaction)
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

@app.get("/api/interactions", response_model=list[schemas.InteractionResponse])
def get_interactions(db: Session = Depends(database.get_db)):
    return db.query(models.Interaction).order_by(models.Interaction.date.desc()).all()

@app.post("/api/chat", response_model=schemas.ChatResponse)
def chat_endpoint(request: schemas.ChatRequest, db: Session = Depends(database.get_db)):
    try:
        result = process_chat(request.message, db)
        return schemas.ChatResponse(
            response=result["response"],
            extracted_data=result.get("extracted_data")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
