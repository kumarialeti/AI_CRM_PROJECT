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

class ExtractedData(BaseModel):
    hcp_name: Optional[str] = None
    interaction_type: Optional[str] = None
    attendees: Optional[List[str]] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[List[str]] = None
    samples_distributed: Optional[List[str]] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[str] = None
    suggested_followups: Optional[List[str]] = None
    
class ChatResponse(BaseModel):
    response: str
    extracted_data: Optional[ExtractedData] = None
