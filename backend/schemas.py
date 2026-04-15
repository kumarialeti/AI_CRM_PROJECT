from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date

class InteractionCreate(BaseModel):
    doctor_name: str
    discussion_topic: str
    medicines_discussed: Optional[str] = None
    notes: Optional[str] = None
    date: Optional[datetime] = None

class InteractionResponse(BaseModel):
    id: int
    doctor_id: int
    discussion_topic: str
    medicines_discussed: Optional[str]
    notes: Optional[str]
    date: datetime
    
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    
class ChatResponse(BaseModel):
    response: str
