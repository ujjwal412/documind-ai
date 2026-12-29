
from sentence_transformers import SentenceTransformer

# Name of the pretrained embedding model
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

# Load the model once when the service starts
model = SentenceTransformer(MODEL_NAME)


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    """
    Convert a list of text strings into numerical embeddings.
    Each embedding contains 384 dimensions.
    """

    if not texts:
        return []

    embeddings = model.encode(
        texts,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    return embeddings.tolist()
