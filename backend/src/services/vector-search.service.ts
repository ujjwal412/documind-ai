
import { DocumentModel, type ITextChunk } from "../models/document.model.js";

interface QueryEmbeddingResponse {
  success: boolean;
  dimensions: number;
  embedding: number[];
}

interface VectorSearchDocument {
  _id: import("mongoose").Types.ObjectId;
  originalName: string;
  chunks: ITextChunk[];
  score: number;
}

export const searchDocuments = async (
  query: string,
  limit: number = 5
) => {
  // Step 1: Generate an embedding for the user's question
  const aiServiceUrl =
    process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

  const response = await fetch(
    `${aiServiceUrl}/api/embed-query`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text: query }),
      signal: AbortSignal.timeout(30000)
    }
  );

  if (!response.ok) {
    throw new Error(
      `AI embedding service failed: ${response.status}`
    );
  }

  const embeddingResult =
    await response.json() as QueryEmbeddingResponse;

  if (
    !embeddingResult.success ||
    embeddingResult.dimensions !== 384 ||
    embeddingResult.embedding.length !== 384
  ) {
    throw new Error("Invalid query embedding received");
  }

  const queryVector = embeddingResult.embedding;

  // Step 2: Search MongoDB Atlas Vector Search
  const documents =
    await DocumentModel.aggregate<VectorSearchDocument>([
      {
        $vectorSearch: {
          index: "autoembed_index_1",
          path: "chunks.embedding",
          queryVector,
          numCandidates: 100,
          limit,
          nestedOptions: {
            scoreMode: "max"
          }
        }
      },
      {
        $project: {
          originalName: 1,
          chunks: 1,
          score: {
            $meta: "vectorSearchScore"
          }
        }
      }
    ] as any[]);

  // Step 3: Find the best matching chunk in each document
  const results = documents.map((document) => {
    let bestChunk: ITextChunk | null = null;
    let bestSimilarity = -Infinity;

    for (const chunk of document.chunks) {
      if (chunk.embedding.length !== 384) {
        continue;
      }

      // Both embeddings are normalized, so dot product
      // gives cosine similarity.
     const similarity = chunk.embedding.reduce(
  (total, value, index) => {
    const queryValue = queryVector[index];

    if (queryValue === undefined) {
      throw new Error("Invalid query embedding dimensions");
    }

    return total + value * queryValue;
  },
  0
);

      if (similarity > bestSimilarity) {
        bestSimilarity = similarity;
        bestChunk = chunk;
      }
    }

    return {
      documentId: document._id.toString(),
      originalName: document.originalName,
      chunkIndex: bestChunk?.chunkIndex ?? null,
      content: bestChunk?.content ?? null,
      similarity: Number(bestSimilarity.toFixed(4)),
      documentScore: document.score
    };
  });

  return results
    .filter((result) => result.content !== null)
    .sort((a, b) => b.similarity - a.similarity);
};
