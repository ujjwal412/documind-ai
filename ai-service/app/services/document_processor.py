
from app.services.chunking_service import chunk_text
from app.services.embedding_service import generate_embeddings


def process_document(text: str) -> dict:
    """
    Process extracted document text:
    1. Divide text into chunks.
    2. Generate embeddings for each chunk.
    3. Return chunks and embeddings.
    """

    if not text or not text.strip():
        return {
            "chunks": [],
            "embeddings": []
        }

    # Step 1: Divide text into smaller chunks
    chunks = chunk_text(
        text,
        chunk_size=500,
        overlap=50
    )

    # Step 2: Generate embeddings for all chunks
    embeddings = generate_embeddings(chunks)

    # Step 3: Return processed data
    return {
        "chunks": chunks,
        "embeddings": embeddings
    }
