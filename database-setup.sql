-- Database setup script for RAG system
-- Run this script in your PostgreSQL database to enable pgvector extension

-- Create extension if not exists
CREATE EXTENSION IF NOT EXISTS vector;

-- Verify extension is installed
SELECT * FROM pg_extension WHERE extname = 'vector';

-- Note: The documents table will be created automatically by TypeORM
-- when synchronize: true is enabled in the config
