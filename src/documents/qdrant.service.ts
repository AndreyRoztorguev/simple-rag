import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';

@Injectable()
export class QdrantService implements OnModuleInit {
  private client: QdrantClient;
  private collectionName = 'documents';

  constructor(private configService: ConfigService) {
    const qdrantUrl =
      this.configService.get<string>('QDRANT_URL') || 'http://localhost:6333';
    this.client = new QdrantClient({ url: qdrantUrl });
  }

  async onModuleInit() {
    await this.ensureCollection();
  }

  private async ensureCollection() {
    try {
      const collections = await this.client.getCollections();
      const collectionExists = collections.collections.some(
        (c) => c.name === this.collectionName,
      );

      if (!collectionExists) {
        await this.client.createCollection(this.collectionName, {
          vectors: {
            size: 1536, // OpenAI ada-002 dimension
            distance: 'Cosine',
          },
        });
        console.log(`Created Qdrant collection: ${this.collectionName}`);
      }
    } catch (error) {
      console.error('Error ensuring Qdrant collection:', error);
      throw error;
    }
  }

  async upsertVector(
    id: string,
    vector: number[],
    payload?: Record<string, any>,
  ): Promise<void> {
    // Convert UUID string to integer hash for Qdrant point ID
    // Qdrant point IDs must be integers, so we hash the UUID
    const pointId = this.uuidToInt(id);

    await this.client.upsert(this.collectionName, {
      wait: true,
      points: [
        {
          id: pointId,
          vector: vector,
          payload: {
            ...payload,
            documentId: id, // Store original UUID in payload
          },
        },
      ],
    });
  }

  async searchVectors(
    queryVector: number[],
    limit: number = 5,
    filter?: Record<string, any>,
  ): Promise<
    Array<{
      id: string;
      score: number;
      payload: Record<string, any>;
    }>
  > {
    const result = await this.client.search(this.collectionName, {
      vector: queryVector,
      limit: limit,
      filter: filter,
      with_payload: true,
    });

    return result.map((point) => ({
      id: (point.payload?.documentId as string) || point.id.toString(),
      score: point.score,
      payload: point.payload || {},
    }));
  }

  async deleteVector(id: string): Promise<void> {
    const pointId = this.uuidToInt(id);
    await this.client.delete(this.collectionName, {
      wait: true,
      points: [pointId],
    });
  }

  async deleteVectors(ids: string[]): Promise<void> {
    const pointIds = ids.map((id) => this.uuidToInt(id));
    await this.client.delete(this.collectionName, {
      wait: true,
      points: pointIds,
    });
  }

  // Convert UUID string to integer hash for Qdrant point ID
  private uuidToInt(uuid: string): number {
    // Simple hash function to convert UUID to integer
    let hash = 0;
    for (let i = 0; i < uuid.length; i++) {
      const char = uuid.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    // Ensure positive integer (Qdrant requires positive integers)
    return Math.abs(hash);
  }
}
