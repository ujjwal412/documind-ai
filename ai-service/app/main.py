
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from app.services.document_processor import process_document
from app.services.embedding_service import generate_embeddings

# Create the FastAPI application
app = FastAPI(
    title="DocuMind AI Service",
    description="AI-powered document intelligence and embedding service",
    version="1.0.0"
)


# Request body schema
class DocumentRequest(BaseModel):
    text: str
class QueryRequest(BaseModel):
    text: str

@app.get("/")
def root():
    return {
        "success": True,
        "message": "DocuMind AI AI service is running"
    }


@app.get("/health")
def health_check():
    return {
        "success": True,
        "message": "AI service is healthy"
    }


@app.post("/api/process-document")
def process_document_endpoint(request: DocumentRequest):

    try:
        # Validate document text
        if not request.text.strip():
            raise HTTPException(
                status_code=400,
                detail="Document text cannot be empty"
            )

        # Process document using our AI pipeline
        result = process_document(request.text)

        return {
            "success": True,
            "message": "Document processed successfully",
            "totalChunks": len(result["chunks"]),
            "totalEmbeddings": len(result["embeddings"]),
            "chunks": result["chunks"],
            "embeddings": result["embeddings"]
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
@app.post("/api/embed-query")
def embed_query(request: QueryRequest):
    try:
        if not request.text.strip():
            raise HTTPException(
                status_code=400,
                detail="Query text cannot be empty"
            )

        embeddings = generate_embeddings([request.text])

        if not embeddings or len(embeddings[0]) != 384:
            raise HTTPException(
                status_code=500,
                detail="Invalid embedding generated"
            )

        return {
            "success": True,
            "message": "Query embedded successfully",
            "dimensions": len(embeddings[0]),
            "embedding": embeddings[0]
        }

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
