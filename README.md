# Simple RAG System with NestJS

A simple Retrieval-Augmented Generation (RAG) system built with NestJS, PostgreSQL, TypeORM, and Qdrant.

## Architecture

- **PostgreSQL**: Stores document metadata and content
- **Qdrant**: High-performance vector database for embeddings and similarity search
- **OpenAI**: Generates embeddings and LLM responses

## Features

- Document storage with embeddings
- High-performance vector similarity search using Qdrant
- RAG query interface that retrieves relevant documents and generates answers
- RESTful API for document management and queries

## Prerequisites

- Node.js (v18 or higher)
- Docker and Docker Compose (for easy setup)
- OpenAI API key (for embeddings and LLM)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Create a `.env` file in the project root with your OpenAI API key:
   ```bash
   OPENAI_API_KEY=your_openai_api_key_here
   ```

3. **Start all services with Docker Compose:**
   ```bash
   docker-compose up -d
   ```
   
   This will start all services:
   - **API**: `http://localhost:3000` (NestJS application)
   - **PostgreSQL**: `localhost:5432` (stores document metadata)
   - **Qdrant**: `http://localhost:6333` (vector database for embeddings)
   - **Adminer**: `http://localhost:8080` (database management UI)
   
   **Note:** The API service will automatically build from the Dockerfile on first run.
   
   **Adminer Access:**
   - System: PostgreSQL
   - Server: postgres
   - Username: postgres
   - Password: postgres
   - Database: rag_db
   
   **Qdrant Dashboard:**
   - Web UI: `http://localhost:6333/dashboard`
   - API: `http://localhost:6333`

   The API will be automatically available at `http://localhost:3000` once containers are running.

### Running Locally (without Docker)

If you prefer to run the API locally while using Docker for databases:

1. **Start only database services:**
   ```bash
   docker-compose up -d postgres qdrant adminer
   ```

2. **Create `.env` file:**
   ```bash
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_DATABASE=rag_db

   # Qdrant Configuration
   QDRANT_URL=http://localhost:6333

   # OpenAI API Key (required)
   OPENAI_API_KEY=your_openai_api_key_here

   # Application Configuration
   PORT=3000
   ```

3. **Install dependencies and run:**
   ```bash
   npm install
   npm run start:dev
   ```

## Docker Commands

**Build and start all services:**
```bash
docker-compose up -d --build
```

**View logs:**
```bash
# All services
docker-compose logs -f

# API only
docker-compose logs -f api
```

**Stop services:**
```bash
docker-compose down
```

**Stop and remove volumes (clean slate):**
```bash
docker-compose down -v
```

**Rebuild API service:**
```bash
docker-compose up -d --build api
```

## API Endpoints

### Documents

- `POST /documents` - Create a new document
  ```json
  {
    "content": "Your document text here",
    "metadata": {"source": "example", "author": "John Doe"}
  }
  ```

- `GET /documents` - Get all documents
- `GET /documents/:id` - Get a specific document
- `DELETE /documents/:id` - Delete a document

### RAG Query

- `POST /rag/query` - Query the RAG system
  ```json
  {
    "query": "What is the main topic?",
    "limit": 5
  }
  ```

  Response:
  ```json
  {
    "answer": "Generated answer based on retrieved context",
    "sources": [
      {
        "id": "uuid",
        "content": "Document content preview...",
        "metadata": {...},
        "similarity": 0.95
      }
    ]
  }
  ```

## Usage Example

1. **Index documents:**
   ```bash
   curl -X POST http://localhost:3000/documents \
     -H "Content-Type: application/json" \
     -d '{
       "content": "NestJS is a progressive Node.js framework for building efficient and scalable server-side applications.",
       "metadata": {"topic": "web development"}
     }'
   ```

2. **Query the RAG system:**
   ```bash
   curl -X POST http://localhost:3000/rag/query \
     -H "Content-Type: application/json" \
     -d '{
       "query": "What is NestJS?",
       "limit": 3
     }'
   ```

## Quick Start Example Script

Run the provided example script to see the API in action:

```bash
./examples.sh
```

Or check `EXAMPLES.md` for detailed usage examples in multiple languages (bash, JavaScript, Python).

## Project Structure

```
src/
├── documents/
│   ├── entities/
│   │   └── document.entity.ts
│   ├── dto/
│   │   └── create-document.dto.ts
│   ├── documents.controller.ts
│   ├── documents.service.ts
│   ├── embedding.service.ts
│   └── documents.module.ts
├── rag/
│   ├── dto/
│   │   └── query.dto.ts
│   ├── rag.controller.ts
│   ├── rag.service.ts
│   └── rag.module.ts
├── app.module.ts
└── main.ts
```

## Notes

- **PostgreSQL**: Stores document metadata and content (no vectors stored here)
- **Qdrant**: Handles all vector storage and similarity search operations
- **Embeddings**: Uses OpenAI's `text-embedding-ada-002` (1536 dimensions)
- **LLM**: Uses `gpt-3.5-turbo` for generating responses
- **Vector Search**: Cosine similarity search powered by Qdrant
- Set `synchronize: false` in production and use proper migrations

## Why Qdrant?

Qdrant is a specialized vector database that offers:
- **High Performance**: Optimized for vector similarity search
- **Scalability**: Handles millions of vectors efficiently
- **Advanced Features**: Filtering, hybrid search, and more
- **Better than pgvector**: Significantly faster for vector operations at scale

## Troubleshooting

### Qdrant Connection Issues

If Qdrant doesn't start or connect:
1. Check if Qdrant container is running: `docker ps`
2. Verify Qdrant is accessible: `curl http://localhost:6333/health`
3. Check logs: `docker logs qdrant-rag`

### Database Connection Issues

1. Ensure PostgreSQL container is running: `docker ps`
2. Verify connection: `psql -h localhost -U postgres -d rag_db`
3. Check environment variables in `.env` file

### OpenAI API Key

Make sure your `.env` file contains a valid OpenAI API key:
```
OPENAI_API_KEY=sk-your-key-here
```

## License

MIT
