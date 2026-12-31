# Import FastAPI to create the backend API
from fastapi import FastAPI

# Import BaseModel to define the request body format
from pydantic import BaseModel

# Import the RAG function that answers user questions
from rag import ask_question

# Import CORS middleware to allow frontend applications
# (HTML, React, etc.) to communicate with this API
from fastapi.middleware.cors import CORSMiddleware

from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from fastapi import Request


# Create the FastAPI application
app = FastAPI()
templates = Jinja2Templates(directory="templates")


# Enable CORS
# This allows requests from your frontend

app.add_middleware(
    CORSMiddleware,

    # Allow requests from all origins
    # (For production, specify your frontend URL instead of "*")
    allow_origins=["*"],

    # Allow cookies and authentication headers
    allow_credentials=True,

    # Allow all HTTP methods (GET, POST, PUT, DELETE, etc.)
    allow_methods=["*"],

    # Allow all request headers
    allow_headers=["*"],
)


# Define the Request Body
# The API expects JSON in this format:
#
# {
#     "question": "What is AI?"
# }
class Query(BaseModel):
    question: str


# Home Endpoint
@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )

# Chat Endpoint
# URL:
# POST http://127.0.0.1:8000/chat
#
# Input:
# {
#     "question": "Who are you?"
# }
#
# Output:
# {
#     "question": "...",
#     "answer": "..."
# }
@app.post("/chat")
def chat(query: Query):

    # Send the user's question to the RAG pipeline
    answer = ask_question(query.question)

    # Return both the question and generated answer
    return {
        "question": query.question,
        "answer": answer
    }