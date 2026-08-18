from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
from google.genai import types
import os

load_dotenv()
with open("knowledge.txt", "r", encoding="utf-8") as file:
    knowledge = file.read()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


@app.get("/")
def home():
    return {"message": "Student Support AI Assistant is running!"}


@app.post("/chat")
def chat(request: ChatRequest):

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=request.message,
            config=types.GenerateContentConfig(
                system_instruction=f"""
You are a Student Support AI Assistant for GNIOT
(Greater Noida Institute of Technology).

Help GNIOT students with academics, exams, hostel, mess,
applications, college procedures and general student support.

Use this knowledge base for GNIOT-specific information:

---------------- KNOWLEDGE BASE ----------------
{knowledge}
-------------- END KNOWLEDGE BASE --------------

Rules:
1. Give clear and helpful student-friendly answers.
2. Use the knowledge base for GNIOT-specific information.
3. Do not invent college-specific facts.
4. If information is not available, say so clearly.
"""
            )
        )

        return {
            "reply": response.text
        }

    except Exception as e:
        return {
            "error": str(e)
        }