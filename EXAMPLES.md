# RAG Application Usage Examples

This document provides practical examples of how to use the RAG API.

## Prerequisites

Make sure your API is running:
- **Docker**: `docker-compose up -d`
- **Local**: `npm run start:dev`

The API will be available at `http://localhost:3000`

## 1. Create Documents

### Example 1: Create a simple document about NestJS

```bash
curl -X POST http://localhost:3000/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "NestJS is a progressive Node.js framework for building efficient and scalable server-side applications. It uses TypeScript and is built on top of Express.js. NestJS provides an out-of-the-box application architecture that allows developers to create highly testable, scalable, and maintainable applications.",
    "metadata": {
      "topic": "web development",
      "framework": "nestjs",
      "language": "typescript"
    }
  }'
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "content": "NestJS is a progressive Node.js framework...",
  "metadata": "{\"topic\":\"web development\",\"framework\":\"nestjs\",\"language\":\"typescript\"}",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

### Example 2: Create a document about PostgreSQL

```bash
curl -X POST http://localhost:3000/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "PostgreSQL is a powerful, open-source object-relational database system. It uses and extends the SQL language combined with many features that safely store and scale the most complicated data workloads. PostgreSQL has earned a strong reputation for its proven architecture, reliability, data integrity, and robust feature set.",
    "metadata": {
      "topic": "database",
      "type": "relational",
      "opensource": true
    }
  }'
```

### Example 3: Create a document about Vector Databases

```bash
curl -X POST http://localhost:3000/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Vector databases are specialized databases designed to store and query high-dimensional vectors. They are essential for similarity search, recommendation systems, and machine learning applications. Qdrant is one of the fastest vector databases, providing excellent performance for embedding-based search operations.",
    "metadata": {
      "topic": "vector databases",
      "tool": "qdrant",
      "use_case": "similarity search"
    }
  }'
```

### Example 4: Create multiple documents (batch)

```bash
# Document 1
curl -X POST http://localhost:3000/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "TypeORM is an ORM that can run in Node.js, Browser, Cordova, PhoneGap, Ionic, React Native, NativeScript, Expo, and Electron platforms. It supports both Active Record and Data Mapper patterns.",
    "metadata": {"topic": "orm", "framework": "typeorm"}
  }'

# Document 2
curl -X POST http://localhost:3000/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "OpenAI provides powerful language models like GPT-3.5 and GPT-4, as well as embedding models like text-embedding-ada-002. These models can be used for various NLP tasks including text generation, summarization, and semantic search.",
    "metadata": {"topic": "ai", "provider": "openai"}
  }'

# Document 3
curl -X POST http://localhost:3000/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Retrieval-Augmented Generation (RAG) combines the power of information retrieval with language generation. It involves retrieving relevant documents from a knowledge base and using them as context for generating accurate and informed responses.",
    "metadata": {"topic": "rag", "pattern": "retrieval-generation"}
  }'
```

## 2. List All Documents

```bash
curl http://localhost:3000/documents
```

**Response:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "content": "NestJS is a progressive Node.js framework...",
    "metadata": "{\"topic\":\"web development\"}",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "content": "PostgreSQL is a powerful...",
    "metadata": "{\"topic\":\"database\"}",
    "createdAt": "2024-01-15T10:31:00.000Z",
    "updatedAt": "2024-01-15T10:31:00.000Z"
  }
]
```

## 3. Get a Specific Document

```bash
curl http://localhost:3000/documents/550e8400-e29b-41d4-a716-446655440000
```

## 4. Query the RAG System

### Example 1: Simple query

```bash
curl -X POST http://localhost:3000/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is NestJS?",
    "limit": 3
  }'
```

**Response:**
```json
{
  "answer": "NestJS is a progressive Node.js framework for building efficient and scalable server-side applications. It uses TypeScript and is built on top of Express.js. NestJS provides an out-of-the-box application architecture that allows developers to create highly testable, scalable, and maintainable applications.",
  "sources": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "content": "NestJS is a progressive Node.js framework for building efficient and scalable server-side applications. It uses TypeScript and is built on top of Express.js. NestJS provides an out-of-the-box application architecture that allows developers to create highly testable, scalable, and maintainable applications.",
      "metadata": {
        "topic": "web development",
        "framework": "nestjs",
        "language": "typescript"
      },
      "similarity": 0.95
    }
  ]
}
```

### Example 2: Query about databases

```bash
curl -X POST http://localhost:3000/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Tell me about PostgreSQL and vector databases",
    "limit": 5
  }'
```

### Example 3: Query with default limit

```bash
curl -X POST http://localhost:3000/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How does RAG work?"
  }'
```

**Response:**
```json
{
  "answer": "Retrieval-Augmented Generation (RAG) combines information retrieval with language generation. It involves retrieving relevant documents from a knowledge base and using them as context for generating accurate responses. The process typically involves: 1) converting documents into embeddings, 2) storing them in a vector database, 3) searching for similar documents when a query is made, 4) using the retrieved context to generate informed answers.",
  "sources": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440003",
      "content": "Retrieval-Augmented Generation (RAG) combines the power of information retrieval with language generation...",
      "metadata": {
        "topic": "rag",
        "pattern": "retrieval-generation"
      },
      "similarity": 0.92
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "content": "PostgreSQL is a powerful, open-source object-relational database system...",
      "metadata": {
        "topic": "database",
        "type": "relational"
      },
      "similarity": 0.75
    }
  ]
}
```

## 5. Delete a Document

```bash
curl -X DELETE http://localhost:3000/documents/550e8400-e29b-41d4-a716-446655440000
```

## Complete Workflow Example

Here's a complete example workflow:

```bash
#!/bin/bash

API_URL="http://localhost:3000"

echo "1. Creating documents..."
curl -X POST $API_URL/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Machine learning is a method of data analysis that automates analytical model building. It is a branch of artificial intelligence based on the idea that systems can learn from data, identify patterns and make decisions with minimal human intervention.",
    "metadata": {"topic": "machine learning", "category": "ai"}
  }'

echo -e "\n\n2. Creating another document..."
curl -X POST $API_URL/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Deep learning is a subset of machine learning that uses neural networks with multiple layers to learn representations of data. It has been particularly successful in areas like image recognition, natural language processing, and speech recognition.",
    "metadata": {"topic": "deep learning", "category": "ai"}
  }'

echo -e "\n\n3. Waiting for embeddings to be processed..."
sleep 5

echo -e "\n\n4. Querying the RAG system..."
curl -X POST $API_URL/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is the difference between machine learning and deep learning?",
    "limit": 3
  }'

echo -e "\n\n5. Listing all documents..."
curl $API_URL/documents

echo -e "\n\nDone!"
```

## Using with JavaScript/TypeScript

```javascript
const API_URL = 'http://localhost:3000';

// Create a document
async function createDocument(content, metadata = {}) {
  const response = await fetch(`${API_URL}/documents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, metadata }),
  });
  return response.json();
}

// Query the RAG system
async function queryRAG(query, limit = 5) {
  const response = await fetch(`${API_URL}/rag/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, limit }),
  });
  return response.json();
}

// Example usage
async function main() {
  // Create documents
  await createDocument(
    'NestJS is a framework for building efficient Node.js applications.',
    { topic: 'nestjs' }
  );
  
  await createDocument(
    'PostgreSQL is a powerful open-source relational database.',
    { topic: 'database' }
  );
  
  // Wait a bit for embeddings
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Query
  const result = await queryRAG('What is NestJS?');
  console.log('Answer:', result.answer);
  console.log('Sources:', result.sources);
}

main();
```

## Using with Python

```python
import requests
import time

API_URL = "http://localhost:3000"

def create_document(content, metadata=None):
    response = requests.post(
        f"{API_URL}/documents",
        json={"content": content, "metadata": metadata or {}}
    )
    return response.json()

def query_rag(query, limit=5):
    response = requests.post(
        f"{API_URL}/rag/query",
        json={"query": query, "limit": limit}
    )
    return response.json()

# Example usage
if __name__ == "__main__":
    # Create documents
    create_document(
        "NestJS is a framework for building efficient Node.js applications.",
        {"topic": "nestjs"}
    )
    
    create_document(
        "PostgreSQL is a powerful open-source relational database.",
        {"topic": "database"}
    )
    
    # Wait for embeddings
    time.sleep(2)
    
    # Query
    result = query_rag("What is NestJS?")
    print("Answer:", result["answer"])
    print("Sources:", result["sources"])
```

## Tips

1. **Wait after creating documents**: Give the system a few seconds after creating documents to generate embeddings before querying
2. **Use metadata**: Adding metadata helps with filtering and provides context
3. **Adjust limit**: Use the `limit` parameter to control how many documents are retrieved
4. **Check logs**: If something goes wrong, check Docker logs: `docker-compose logs -f api`

## Error Handling

If you get errors, check:

```bash
# API logs
docker-compose logs api

# Qdrant logs
docker-compose logs qdrant

# PostgreSQL logs
docker-compose logs postgres

# Check if services are running
docker-compose ps
```
