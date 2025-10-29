-- Manual migration for documents table
-- Run this if TypeORM synchronize doesn't work with pgvector

-- Drop table if exists (be careful in production!)
-- DROP TABLE IF EXISTS documents;

CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  metadata TEXT,
  embedding vector(1536),
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Create index for vector similarity search (optional but recommended for performance)
CREATE INDEX IF NOT EXISTS documents_embedding_idx ON documents 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Note: The ivfflat index is approximate and good for large datasets
-- For smaller datasets (< 100k vectors), you can omit the index
