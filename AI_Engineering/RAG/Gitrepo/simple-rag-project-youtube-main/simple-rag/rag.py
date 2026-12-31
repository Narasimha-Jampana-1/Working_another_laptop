from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_ollama import ChatOllama


# Load Embedding Model
embedding = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


# Load Existing Chroma Database
vectorstore = Chroma(
    persist_directory="chroma_db",
    embedding_function=embedding
)


# Create Retriever
retriever = vectorstore.as_retriever(
    search_type="similarity",
    search_kwargs={"k": 3}
)


# Helper Function
# Converts Documents into Text
def format_docs(docs):
    return "\n\n".join(doc.page_content for doc in docs)


# Prompt Template

prompt = ChatPromptTemplate.from_template("""
You are Kalyan Sai's AI portfolio assistant.

Use the provided context to answer questions about:
- Education
- Skills
- Projects
- Experience
- Certifications
- Achievements

If the answer cannot be found in the context, reply:
"Sorry, I couldn't find that information in my portfolio."

Context:
{context}

Question:
{question}

Answer:
""")
# Load LLM
llm = ChatOllama(
    model="qwen2.5:3b",
    temperature=0
)

# Build RAG Chain
chain = (
    {
        "context": retriever | format_docs,
        "question": RunnablePassthrough()
    }
    | prompt
    | llm
    | StrOutputParser()
)


# Function for FastAPI
def ask_question(question: str):
    """
    Takes a user question and returns the RAG answer.
    """
    return chain.invoke(question)