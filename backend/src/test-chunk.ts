import { splitTextIntoChunks } from "./services/chunk.service.js";

const sampleText =
  "DocuMind AI is a document intelligence platform. " +
  "It extracts text from PDF files. " +
  "It divides large documents into smaller chunks. " +
  "These chunks will be used to generate embeddings. " +
  "Embeddings help AI retrieve relevant information.";

const chunks = splitTextIntoChunks(sampleText, 100, 20);

console.log("Total chunks:", chunks.length);

chunks.forEach((chunk) => {
  console.log(`\nChunk ${chunk.chunkIndex}:`);
  console.log(chunk.content);
});