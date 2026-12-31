# Hybrid Search RAG - Complete Notes

# Hybrid Search RAG (Retrieval Augmented Generation)

> Beginner to Advanced Guide

---

# Table of Contents

1. What is RAG?
2. Why do we need RAG?
3. Problems with Normal LLMs
4. Traditional RAG Architecture
5. Dense Search (Semantic Search)
6. Keyword Search (Sparse Search)
7. Problems with Dense Search
8. Problems with Keyword Search
9. What is Hybrid Search?
10. Hybrid Search Architecture
11. Step-by-Step Working
12. BM25 Algorithm
13. Vector Search
14. Score Fusion
15. Reciprocal Rank Fusion (RRF)
16. Advantages
17. Disadvantages
18. Real-world Applications
19. Interview Questions
20. Summary

---

# 1. What is RAG?

RAG stands for

**Retrieval Augmented Generation**

It is a technique where an LLM first retrieves relevant information from an external knowledge source before generating the final answer.

Instead of relying only on its trained knowledge, the model first searches your documents.

Think of it like this:

```
User Question
      ↓
Retrieve Relevant Documents
      ↓
Send Question + Documents
      ↓
LLM Generates Answer
```

---

# Example

Suppose your company has

- HR Policies
- Employee Handbook
- Leave Rules
- Insurance Documents

If an employee asks

> "How many maternity leave days are available?"

Without RAG

LLM may hallucinate.

With RAG

LLM searches the HR documents first and then answers.

---

# 2. Why do we need RAG?

LLMs have several limitations.

### They don't know

- Your company data
- Private documents
- Latest information
- Internal policies

They only know what they were trained on.

Therefore,

We connect LLMs with external knowledge.

That is RAG.

---

# 3. Problems with Normal LLMs

Normal LLMs

❌ Hallucinate

Example

Question:

Who is my company's CEO?

LLM doesn't know.

Still, it generates an answer.

This is called hallucination.

---

Another problem

Knowledge cutoff.

Suppose GPT was trained until 2025.

Today is 2026.

It won't know the latest updates.

---

Another problem

Cannot access

- PDFs
- Word files
- Databases
- Company documents

Unless we provide them.

---

# 4. Traditional RAG Architecture

```
                Documents

        PDF
        DOCX
        TXT
        Database

             ↓

Document Loader

             ↓

Text Splitter

             ↓

Embedding Model

             ↓

Vector Database

==============================

User Question

↓

Embedding Model

↓

Similarity Search

↓

Top K Chunks

↓

Prompt

↓

LLM

↓

Final Answer
```

---

# Example

Suppose the document says

"The Transformer architecture uses self-attention."

User asks

"What does Transformer use?"

Question becomes embedding.

Vector DB searches similar embeddings.

Retrieved chunk

"The Transformer architecture uses self-attention."

LLM answers

"Transformer uses self-attention."

---

# 5. Dense Search (Semantic Search)

Dense Search is based on meaning.

It uses embeddings.

Instead of matching words,

it matches meaning.

Example

Document

"The automobile is parked outside."

Question

"Where is the car?"

Notice

Document contains

automobile

Question contains

car

Keyword search fails.

Dense search succeeds because

car ≈ automobile

Their embeddings are close.

---

Embedding Example

```
Car

↓

[0.23,
0.81,
0.67,
0.42,
...]

Automobile

↓

[0.22,
0.80,
0.66,
0.43,
...]

Almost identical vectors.
```

Hence,

Similarity becomes high.

---

Advantages

✔ Understands meaning

✔ Finds synonyms

✔ Finds related concepts

✔ Better contextual search

---

# 6. Keyword Search (Sparse Search)

Keyword search matches exact words.

Example

Document

Hybrid Search uses BM25.

Question

What is BM25?

Keyword BM25 matches exactly.

Perfect retrieval.

---

Another example

Question

Python Programming

Document

Python Programming

Perfect match.

---

No embeddings required.

No semantic understanding.

Just word matching.

---

Popular algorithms

- TF-IDF
- BM25

---

# 7. Problems with Dense Search

Dense search is semantic.

Sometimes semantics become too broad.

Example

Question

Apple stock

Document 1

Apple fruit benefits

Document 2

Apple Inc. stock price

Embeddings may retrieve both.

But user wanted stock.

---

Another example

Question

Python list append()

Document

Python snake species

Both contain Python.

Semantic confusion may occur.

---

Dense Search struggles with

✔ IDs

✔ Product numbers

✔ Exact names

✔ Error codes

✔ Serial numbers

✔ API names

---

Example

Question

Error 404

Embedding may retrieve

Network issues

instead of

HTTP 404.

---

# 8. Problems with Keyword Search

Keyword search only checks exact words.

Example

Question

Car

Document

Automobile

No matching word.

No retrieval.

---

Question

AI Engineer

Document

Artificial Intelligence Engineer

Keyword search may fail.

---

Question

Laptop

Document

Notebook Computer

Fails again.

---

# 9. What is Hybrid Search?

Hybrid Search combines

Dense Search

+

Keyword Search

Together.

Instead of using only one retrieval method,

we use both.

```
Question

↓

Dense Search

↓

Top Results

+

Keyword Search

↓

Top Results

↓

Merge

↓

Rank

↓

LLM
```

This gives much better retrieval accuracy.

---

# Why Hybrid Search?

Dense Search

✔ Understands meaning

❌ Weak at exact keywords

Keyword Search

✔ Exact matching

❌ Doesn't understand meaning

Hybrid Search

✔ Both advantages

✔ Better retrieval

---

# Example

Question

Error code ERR_CONNECTION_RESET

Keyword Search

Finds exact error code.

Dense Search

Finds documents discussing network reset.

Hybrid Search combines both.

Perfect answer.

---

# 10. Hybrid Search Architecture

```
                     Documents

                        │

            ┌───────────┴───────────┐

            │                       │

      Embedding Model          BM25 Index

            │                       │

     Vector Database         Keyword Index

            │                       │

            └───────────┬───────────┘

                        │

User Question

↓

Embedding

↓

Vector Search

+

BM25 Search

↓

Merge Results

↓

Ranking

↓

Top Documents

↓

LLM

↓

Answer
```

---

# 11. Step-by-Step Working

Step 1

Load documents.

↓

Step 2

Split into chunks.

↓

Step 3

Create embeddings.

↓

Step 4

Store embeddings.

↓

Step 5

Build BM25 index.

↓

Step 6

User asks question.

↓

Step 7

Run Vector Search.

↓

Step 8

Run BM25 Search.

↓

Step 9

Combine results.

↓

Step 10

Send best chunks to LLM.

↓

Answer generated.

---

# 12. BM25

BM25 is an improved ranking algorithm.

It scores documents based on

- keyword frequency
- document length
- inverse document frequency

Unlike TF-IDF,

BM25 handles long documents much better.

---

Suppose

Document A

Python Python Python

Document B

Python

BM25 doesn't blindly prefer A.

It normalizes document length.

Hence better ranking.

---

# 13. Vector Search

Vector Search compares embeddings.

Example

Question embedding

↓

[0.51,0.72,0.12...]

Document embedding

↓

[0.49,0.70,0.13...]

Cosine similarity

↓

0.98

High similarity.

Document retrieved.

---

Popular Vector Databases

- ChromaDB
- Pinecone
- FAISS
- Weaviate
- Milvus
- Qdrant

---

# 14. Score Fusion

Now we have

BM25 Score

AND

Vector Score

Need to combine them.

This process is called

Score Fusion.

---

Example

Vector Search

Document A

0.95

Keyword Search

Document A

0.80

Final Score

Combination of both.

Highest score wins.

---

# 15. Reciprocal Rank Fusion (RRF)

Instead of combining scores,

RRF combines rankings.

Formula

```
Score = Σ 1 / (k + rank)
```

where

k is usually 60.

Higher ranked documents receive higher scores.

RRF is one of the most popular fusion techniques because

- Simple
- Fast
- Robust
- Doesn't require score normalization

---

# Example

Vector Search

Document A Rank 1

Keyword Search

Document A Rank 2

RRF combines these rankings.

Document A gets a high final score.

---

# 16. Advantages

✅ Better accuracy

✅ Fewer hallucinations

✅ Better retrieval

✅ Finds synonyms

✅ Finds exact keywords

✅ Excellent for enterprise search

✅ Better than pure semantic search

---

# 17. Disadvantages

❌ Slightly slower

Two searches instead of one.

❌ More infrastructure

Need

- Vector DB
- BM25 Index

❌ More tuning

Need to balance scores.

---

# 18. Real-world Applications

Customer Support

Enterprise Chatbots

Medical AI

Legal Search

Research Paper Search

HR Policy Chatbots

Banking Assistants

Insurance Assistants

Coding Assistants

Document Q&A

---

# 19. Interview Questions

### What is Hybrid Search?

Hybrid Search combines semantic search and keyword search for better retrieval.

---

### Why not use only Vector Search?

Because vector search struggles with exact keywords, IDs, and error codes.

---

### Why not use only BM25?

Because BM25 cannot understand semantic meaning or synonyms.

---

### Which algorithm is used for keyword search?

BM25.

---

### Which algorithm is used for semantic search?

Embedding similarity (Cosine Similarity).

---

### What is RRF?

Reciprocal Rank Fusion combines rankings from multiple retrieval systems.

---

### Which databases support Hybrid Search?

- Elasticsearch
- OpenSearch
- Azure AI Search
- Weaviate
- Qdrant
- Pinecone (Hybrid support)
- Milvus

---

# 20. Summary

Traditional RAG

Question

↓

Embedding

↓

Vector Search

↓

LLM

↓

Answer

---

Hybrid Search RAG

Question

↓

Embedding

↓

Vector Search

+

BM25 Search

↓

Merge Results

↓

Top Chunks

↓

LLM

↓

Better Answer

---

# Final Takeaway

Normal RAG uses only semantic retrieval.

Hybrid Search RAG combines

✔ Semantic Search

+

✔ Keyword Search

to retrieve more accurate documents before sending them to the LLM.

This reduces hallucinations, improves retrieval quality, and provides better answers, especially for enterprise and production AI systems.

---

# One-Line Interview Answer

"Hybrid Search RAG combines dense vector search with sparse keyword search, merges their retrieval results using techniques like Reciprocal Rank Fusion (RRF), and provides more accurate context to the LLM than either method alone."