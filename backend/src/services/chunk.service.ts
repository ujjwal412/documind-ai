interface TextChunk {
  chunkIndex: number;
  content: string;
}

export const splitTextIntoChunks = (
  text: string,
  chunkSize: number = 500,
  overlap: number = 100
): TextChunk[] => {

  // Step 1: Validate input
  if (!text || text.trim().length === 0) {
    return [];
  }

  if (chunkSize <= 0 || overlap < 0 || overlap >= chunkSize) {
    throw new Error("Invalid chunk size or overlap");
  }

  // Step 2: Clean extracted text
  const cleanedText = text.replace(/\s+/g, " ").trim();

  // Step 3: Create chunks
  const chunks: TextChunk[] = [];

  let startIndex = 0;
  let chunkIndex = 0;

  while (startIndex < cleanedText.length) {
    const endIndex = startIndex + chunkSize;

    const chunkContent = cleanedText.slice(
      startIndex,
      endIndex
    );

    chunks.push({
      chunkIndex,
      content: chunkContent
    });

    // Step 4: Move forward while preserving overlap
    startIndex += chunkSize - overlap;
    chunkIndex++;
  }

  return chunks;
};