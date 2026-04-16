import os
import json
import re
from dotenv import load_dotenv, find_dotenv
load_dotenv(find_dotenv())
from langgraph.prebuilt import create_react_agent
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from agent.tools import tools_list

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    api_key=os.environ.get("GROQ_API_KEY", "dummy_key") # Requires GROQ_API_KEY in env
)

# Separate LLM instance for extraction (same model, but different prompt)
extraction_llm = ChatGroq(
    model="llama-3.1-8b-instant",
    api_key=os.environ.get("GROQ_API_KEY", "dummy_key")
)

system_prompt = """
You are an AI-first CRM assistant for Medical Representatives (HCP module). 
Your job is to help the sales representative manage interactions with doctors (Healthcare Professionals).
You have access to a set of tools to:
1. Log new interactions (log_interaction). Make sure to extract the doctor's name, discussion topic, and potentially medicines.
2. Edit an existing interaction (edit_interaction).
3. Get previous interactions (get_interaction).
4. Schedule follow-ups (schedule_followup).
5. Generate reports (generate_report).

Analyze the user's input, decide which tool is best, and execute it. 
If the user is providing details about a meeting they just had, use the log_interaction tool.
Always be professional and clearly summarize what action you took.
"""

agent_executor = create_react_agent(llm, tools_list, prompt=system_prompt)

EXTRACTION_PROMPT = """You are a data extraction assistant. Extract structured information from the user's message about an HCP (Healthcare Professional) interaction.

Return ONLY a valid JSON object with these fields (use null for fields you cannot extract):
{{
  "hcp_name": "Doctor's full name or null",
  "interaction_type": "Meeting or Call or Email or Conference or null",
  "attendees": ["list of attendee names"] or null,
  "topics_discussed": "Key discussion topics or null",
  "materials_shared": ["list of materials/brochures shared"] or null,
  "samples_distributed": ["list of medicine samples given"] or null,
  "sentiment": "Positive or Neutral or Negative or null",
  "outcomes": "Key outcomes or agreements or null",
  "follow_up_actions": "Next steps or tasks or null",
  "suggested_followups": ["list of 2-3 suggested follow-up actions"] or null
}}

User message: {message}

Return ONLY the JSON, no other text.
"""

def extract_interaction_data(message: str) -> dict:
    """Use LLM to extract structured interaction data from user message."""
    try:
        extraction_response = extraction_llm.invoke([
            HumanMessage(content=EXTRACTION_PROMPT.format(message=message))
        ])
        raw_text = extraction_response.content.strip()
        
        # Try to find JSON in the response
        json_match = re.search(r'\{[\s\S]*\}', raw_text)
        if json_match:
            data = json.loads(json_match.group())
            # Clean up null values
            cleaned = {}
            for key, value in data.items():
                if value is not None and value != "null" and value != "" and value != []:
                    cleaned[key] = value
            return cleaned if cleaned else None
        return None
    except Exception as e:
        print(f"Extraction error: {e}")
        return None

def process_chat(message: str, db_session) -> dict:
    """Takes a user message, passes to LangGraph agent, returns response + extracted data."""
    # Note: We pass db_session if we needed thread-local DB, but our tools create their own sessions.
    try:
        # Run agent for the conversational response
        response = agent_executor.invoke({"messages": [HumanMessage(content=message)]})
        response_text = response["messages"][-1].content
        
        # Extract structured data from the original user message
        extracted_data = extract_interaction_data(message)
        
        return {
            "response": response_text,
            "extracted_data": extracted_data
        }
    except Exception as e:
        return {
            "response": f"Error interacting with AI agent: {str(e)}",
            "extracted_data": None
        }
