from langchain_core.tools import tool
from datetime import datetime
import json
from .. import models, database

@tool
def log_interaction(doctor_name: str, discussion_topic: str, medicines_discussed: str = "", notes: str = "") -> str:
    """Logs a new interaction with a Healthcare Professional (HCP)."""
    db = database.SessionLocal()
    try:
        doctor = db.query(models.Doctor).filter(models.Doctor.name.ilike(f"%{doctor_name}%")).first()
        if not doctor:
            doctor = models.Doctor(name=doctor_name)
            db.add(doctor)
            db.commit()
            db.refresh(doctor)
        
        interaction = models.Interaction(
            doctor_id=doctor.id,
            discussion_topic=discussion_topic,
            medicines_discussed=medicines_discussed,
            notes=notes,
            date=datetime.utcnow()
        )
        db.add(interaction)
        db.commit()
        return f"Successfully logged interaction for {doctor.name}. Topic: {discussion_topic}."
    except Exception as e:
        return f"Error logging interaction: {str(e)}"
    finally:
        db.close()

@tool
def edit_interaction(doctor_name: str, new_discussion_topic: str = "", new_medicines: str = "", new_notes: str = "") -> str:
    """Edits the most recent interaction for a specific Healthcare Professional."""
    db = database.SessionLocal()
    try:
        doctor = db.query(models.Doctor).filter(models.Doctor.name.ilike(f"%{doctor_name}%")).first()
        if not doctor:
            return f"Error: Doctor {doctor_name} not found."
        
        interaction = db.query(models.Interaction).filter(models.Interaction.doctor_id == doctor.id).order_by(models.Interaction.date.desc()).first()
        if not interaction:
            return f"Error: No interactions found for {doctor.name}."
            
        if new_discussion_topic:
            interaction.discussion_topic = new_discussion_topic
        if new_medicines:
            interaction.medicines_discussed = new_medicines
        if new_notes:
            interaction.notes = new_notes
            
        db.commit()
        return f"Successfully updated the latest interaction for {doctor.name}."
    except Exception as e:
        return f"Error editing interaction: {str(e)}"
    finally:
        db.close()

@tool
def get_interaction(doctor_name: str) -> str:
    """Retrieves previous interactions with a specific Healthcare Professional."""
    db = database.SessionLocal()
    try:
        doctor = db.query(models.Doctor).filter(models.Doctor.name.ilike(f"%{doctor_name}%")).first()
        if not doctor:
            return f"No records found for {doctor_name}."
            
        interactions = db.query(models.Interaction).filter(models.Interaction.doctor_id == doctor.id).order_by(models.Interaction.date.desc()).limit(5).all()
        if not interactions:
            return f"No interactions logged yet for {doctor.name}."
            
        result = [f"- {i.date.strftime('%Y-%m-%d')}: {i.discussion_topic} (Medicines: {i.medicines_discussed})" for i in interactions]
        return f"Recent interactions for {doctor.name}:\n" + "\n".join(result)
    except Exception as e:
        return f"Error getting interactions: {str(e)}"
    finally:
        db.close()

@tool
def schedule_followup(doctor_name: str, reason: str, days_from_now: int = 7) -> str:
    """Schedules a follow-up meeting with a Healthcare Professional."""
    from datetime import date, timedelta
    db = database.SessionLocal()
    try:
        doctor = db.query(models.Doctor).filter(models.Doctor.name.ilike(f"%{doctor_name}%")).first()
        if not doctor:
            doctor = models.Doctor(name=doctor_name)
            db.add(doctor)
            db.commit()
            db.refresh(doctor)
            
        follow_date = date.today() + timedelta(days=days_from_now)
        followup = models.FollowUp(
            doctor_id=doctor.id,
            scheduled_date=follow_date,
            reason=reason
        )
        db.add(followup)
        db.commit()
        return f"Successfully scheduled a follow-up with {doctor.name} on {follow_date} for: {reason}."
    except Exception as e:
        return f"Error scheduling followup: {str(e)}"
    finally:
        db.close()

@tool
def generate_report(doctor_name: str = None) -> str:
    """Generates a summary report of interactions. If doctor_name is provided, it summarizes for that doctor. Otherwise, it summarizes all."""
    db = database.SessionLocal()
    try:
        if doctor_name:
            doctor = db.query(models.Doctor).filter(models.Doctor.name.ilike(f"%{doctor_name}%")).first()
            if not doctor:
                return f"Cannot generate report: Doctor {doctor_name} not found."
            interactions = db.query(models.Interaction).filter(models.Interaction.doctor_id == doctor.id).all()
            title = f"Report for {doctor.name}"
        else:
            interactions = db.query(models.Interaction).all()
            title = "Overall Interaction Report"
            
        if not interactions:
            return f"{title}: No interactions found."
            
        total = len(interactions)
        medicines = set(i.medicines_discussed for i in interactions if i.medicines_discussed)
        
        report = f"*** {title} ***\nTotal Interactions: {total}\nMedicines Discussed: {', '.join(medicines)}"
        return report
    except Exception as e:
        return f"Error generating report: {str(e)}"
    finally:
        db.close()

tools_list = [log_interaction, edit_interaction, get_interaction, schedule_followup, generate_report]
