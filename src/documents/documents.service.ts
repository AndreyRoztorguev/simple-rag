import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Document } from './entities/document.entity';
import { EmbeddingService } from './embedding.service';
import { QdrantService } from './qdrant.service';
import { CreateDocumentDto } from './dto/create-document.dto';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    private embeddingService: EmbeddingService,
    private qdrantService: QdrantService,
  ) {}

  async create(createDocumentDto: CreateDocumentDto): Promise<Document> {
    // Generate embedding
    const embedding = await this.embeddingService.generateEmbedding(
      createDocumentDto.content,
    );

    // Save document metadata in PostgreSQL
    const document = this.documentRepository.create({
      content: createDocumentDto.content,
      metadata: createDocumentDto.metadata
        ? JSON.stringify(createDocumentDto.metadata)
        : null,
    });

    const savedDocument = await this.documentRepository.save(document);

    // Store vector in Qdrant with document ID as point ID
    await this.qdrantService.upsertVector(savedDocument.id, embedding, {
      content: createDocumentDto.content.substring(0, 500), // Store preview in payload
      metadata: createDocumentDto.metadata || {},
    });

    return savedDocument;
  }

  async findAll(): Promise<Document[]> {
    return this.documentRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Document> {
    return this.documentRepository.findOne({ where: { id } });
  }

  async searchSimilar(
    queryEmbedding: number[],
    limit: number = 5,
  ): Promise<Array<Document & { similarity: number }>> {
    // Search vectors in Qdrant
    const vectorResults = await this.qdrantService.searchVectors(
      queryEmbedding,
      limit,
    );

    // Fetch full documents from PostgreSQL
    const documentIds = vectorResults.map((result) => result.id);
    const documents = await this.documentRepository.find({
      where: { id: In(documentIds) },
    });

    // Create a map for quick lookup
    const documentMap = new Map(documents.map((doc) => [doc.id, doc]));

    // Combine results with similarity scores
    return vectorResults
      .map((result) => {
        const document = documentMap.get(result.id);
        if (!document) return null;

        return {
          ...document,
          similarity: result.score,
        };
      })
      .filter((doc): doc is Document & { similarity: number } => doc !== null);
  }

  async remove(id: string): Promise<void> {
    // Delete from PostgreSQL
    await this.documentRepository.delete(id);
    // Delete vector from Qdrant
    await this.qdrantService.deleteVector(id);
  }
}
