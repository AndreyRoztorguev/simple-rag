#!/bin/bash

# RAG API Usage Example Script
# Make sure your API is running: docker-compose up -d

API_URL="http://localhost:3000"

echo "🚀 RAG API Usage Examples"
echo "=========================="
echo ""

echo "📝 Step 1: Creating sample documents..."
echo ""

echo "Creating document about NestJS..."
curl -s -X POST $API_URL/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "NestJS is a progressive Node.js framework for building efficient and scalable server-side applications. It uses TypeScript and is built on top of Express.js. NestJS provides an out-of-the-box application architecture that allows developers to create highly testable, scalable, and maintainable applications.",
    "metadata": {
      "topic": "web development",
      "framework": "nestjs",
      "language": "typescript"
    }
  }' | jq -r '.id + " - NestJS document created"'

echo "Creating document about PostgreSQL..."
curl -s -X POST $API_URL/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "PostgreSQL is a powerful, open-source object-relational database system. It uses and extends the SQL language combined with many features that safely store and scale the most complicated data workloads. PostgreSQL has earned a strong reputation for its proven architecture, reliability, data integrity, and robust feature set.",
    "metadata": {
      "topic": "database",
      "type": "relational",
      "opensource": true
    }
  }' | jq -r '.id + " - PostgreSQL document created"'

echo "Creating document about Vector Databases..."
curl -s -X POST $API_URL/documents \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Vector databases are specialized databases designed to store and query high-dimensional vectors. They are essential for similarity search, recommendation systems, and machine learning applications. Qdrant is one of the fastest vector databases, providing excellent performance for embedding-based search operations.",
    "metadata": {
      "topic": "vector databases",
      "tool": "qdrant",
      "use_case": "similarity search"
    }
  }' | jq -r '.id + " - Vector Databases document created"'

echo ""
echo "⏳ Waiting for embeddings to be processed..."
sleep 5

echo ""
echo "🔍 Step 2: Querying the RAG system..."
echo ""

echo "Query: 'What is NestJS?'"
echo "---"
curl -s -X POST $API_URL/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What is NestJS?",
    "limit": 3
  }' | jq '.'

echo ""
echo "Query: 'Tell me about databases'"
echo "---"
curl -s -X POST $API_URL/rag/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Tell me about databases",
    "limit": 2
  }' | jq '.'

echo ""
echo "📋 Step 3: Listing all documents..."
curl -s $API_URL/documents | jq 'length as $count | "Total documents: \($count)"'

echo ""
echo "✅ Done! Check the results above."
echo ""
echo "💡 Tip: You can also use the API directly:"
echo "   - Documents: curl $API_URL/documents"
echo "   - Query: curl -X POST $API_URL/rag/query -H 'Content-Type: application/json' -d '{\"query\": \"your question\"}'"
