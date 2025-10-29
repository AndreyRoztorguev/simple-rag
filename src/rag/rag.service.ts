import { Injectable } from '@nestjs/common';
import { DocumentsService } from '../documents/documents.service';
import { EmbeddingService } from '../documents/embedding.service';
import { QueryDto } from './dto/query.dto';

@Injectable()
export class RagService {
  constructor(
    private documentsService: DocumentsService,
    private embeddingService: EmbeddingService,
  ) {}

  async query(queryDto: QueryDto): Promise<{ answer: string; sources: any[] }> {
    // Generate embedding for the query
    const queryEmbedding = await this.embeddingService.generateEmbedding(
      queryDto.query,
    );

    // Find similar documents
    const similarDocuments = await this.documentsService.searchSimilar(
      queryEmbedding,
      queryDto.limit || 5,
    );

    // Extract content from similar documents
    const context = similarDocuments.map((doc) => doc.content);

    // Generate response using retrieved context
    const answer = await this.embeddingService.generateResponse(
      queryDto.query,
      context,
    );

    return {
      answer,
      sources: similarDocuments.map((doc) => ({
        id: doc.id,
        content: doc.content.substring(0, 200) + '...',
        metadata: doc.metadata ? JSON.parse(doc.metadata) : null,
        similarity: doc.similarity,
      })),
    };
  }
}
