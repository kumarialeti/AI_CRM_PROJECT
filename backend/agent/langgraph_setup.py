import os
from langgraph.prebuilt import create_react_agent
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage
from .tools import tools_list

llm = ChatGroq(
    model="gemma2-9b-it",
    api_key=os.environ.get("GROQ_API_KEY", "dummy_key") # Requires GROQ_API_KEY in env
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

agent_executor = create_react_agent(llm, tools_list, state_modifier=system_prompt)

def process_chat(message: str, db_session) -> str:
    """Takes a user message, passes to LangGraph agent, returns the final text response."""
    # Note: We pass db_session if we needed thread-local DB, but our tools create their own sessions.
    try:
        response = agent_executor.invoke({"messages": [HumanMessage(content=message)]})
        # The last message in the list is the AI's final response
        return response["messages"][-1].content
    except Exception as e:
        return f"Error interacting with AI agent: {str(e)}"
