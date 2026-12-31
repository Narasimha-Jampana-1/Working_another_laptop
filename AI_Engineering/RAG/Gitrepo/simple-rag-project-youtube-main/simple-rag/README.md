# Simple RAG Application

This is a small Retrieval-Augmented Generation (RAG) project built for my YouTube channel. It uses a FastAPI backend, a simple HTML chat UI, ChromaDB for vector storage, Hugging Face embeddings, and an Ollama-hosted LLM to answer questions from a local document.

## What it does

- Loads knowledge from `data/data.txt`
- Stores embeddings in `chroma_db/`
- Accepts user questions through a FastAPI `/chat` endpoint
- Returns answers generated from retrieved document context
- Serves a lightweight browser chat interface from `templates/index.html`

## Tech Stack

- FastAPI
- Pydantic
- Jinja2
- LangChain
- LangChain Chroma
- Hugging Face sentence-transformer embeddings
- Ollama

## Project Structure

- `app.py` - FastAPI app and API routes
- `rag.py` - RAG pipeline, retriever, prompt, and LLM chain
- `data/data.txt` - Source text used to build the knowledge base
- `chroma_db/` - Persisted Chroma vector store
- `templates/index.html` - Simple frontend chat page
- `rag_code.ipynb` - Notebook used while experimenting and explaining the project
- `requirements.txt` - Python dependencies

## Prerequisites

- Python 3.10 or newer
- Ollama installed and running locally
- The `qwen2.5:3b` model available in Ollama, or update `rag.py` to use a model you have installed

## Setup

1. Create and activate a virtual environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Make sure Ollama is running and the selected model is available.

## Run the App

Start the FastAPI server:

```bash
uvicorn app:app --reload
```

Then open:

- `http://127.0.0.1:8000/` for the chat UI
- `http://127.0.0.1:8000/docs` for the API docs

## API

### POST `/chat`

Request body:

```json
{
  "question": "What skills does this portfolio mention?"
}
```

Response:

```json
{
  "question": "What skills does this portfolio mention?",
  "answer": "..."
}
```

## How It Works

1. The document text is embedded with `sentence-transformers/all-MiniLM-L6-v2`.
2. Chroma stores the embeddings in `chroma_db/`.
3. When a question is submitted, the retriever fetches the most relevant chunks.
4. The prompt combines the retrieved context with the question.
5. Ollama generates the final answer.
