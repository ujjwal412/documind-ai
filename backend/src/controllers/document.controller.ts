import mongoose from "mongoose";
import type { Request, Response } from "express";
import { extractPdfText } from "../services/pdf.service.js";
import { DocumentModel } from "../models/document.model.js";



export const uploadDocument = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Step 1: Check uploaded file
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please upload a PDF file"
      });
      return;
    }

    // Step 2: Extract text from PDF
    const extractedText = await extractPdfText(req.file.path);

    if (!extractedText.trim()) {
      res.status(400).json({
        success: false,
        message: "No readable text found in the PDF"
      });
      return;
    }

    // Step 3: Send extracted text to Python AI service
    const aiServiceUrl =
      process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

    const aiResponse = await fetch(
      `${aiServiceUrl}/api/process-document`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: extractedText
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    if (!aiResponse.ok) {
      throw new Error(
        `AI service failed with status ${aiResponse.status}`
      );
    }

    // Step 4: Receive chunks and embeddings
    const aiResult = await aiResponse.json() as {
      success: boolean;
      totalChunks: number;
      totalEmbeddings: number;
      chunks: string[];
      embeddings: number[][];
    };

    if (
  !aiResult.success ||
  aiResult.chunks.length !== aiResult.embeddings.length ||
  aiResult.embeddings.some(
    (embedding) => embedding.length !== 384
  )
) {
  throw new Error("Invalid response received from AI service");
}

    // Step 5: Combine each chunk with its embedding
    const chunks = aiResult.chunks.map((content, index) => {
  const embedding = aiResult.embeddings[index];

  // Ensure an embedding exists for this chunk
  if (!embedding || embedding.length !== 384) {
    throw new Error(`Invalid embedding for chunk ${index}`);
  }

  return {
    chunkIndex: index,
    content,
    embedding
  };
});

    // Step 6: Save document and embeddings in MongoDB
    const savedDocument = await DocumentModel.create({
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      extractedText,
      chunks,
      status: "processed"
    });

    // Step 7: Send response
    res.status(201).json({
      success: true,
      message: "PDF uploaded and processed by AI successfully",
      document: {
        id: savedDocument._id,
        originalName: savedDocument.originalName,
        fileSize: savedDocument.fileSize,
        mimeType: savedDocument.mimeType,
        status: savedDocument.status,
        chunkCount: savedDocument.chunks.length,
        createdAt: savedDocument.createdAt
      }
    });

  } catch (error) {
    console.error("Document upload error:", error);

    res.status(502).json({
      success: false,
      message: "Document processing failed. Please check the AI service.",
    });
  }
};





export const getDocumentById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Step 1: Extract ID from route parameters
    const id = req.params.id;

    console.log("Received ID:", id);
    console.log("ID type:", typeof id);
    console.log("ID length:", id?.length);
    console.log("Is valid:", 
      typeof id === "string" &&
      mongoose.Types.ObjectId.isValid(id)
    );

    // Step 2: Validate MongoDB ObjectId
    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
      return;
    }

    // Step 3: Find document in MongoDB
    const document = await DocumentModel.findById(id);

    // Step 4: Check whether document exists
    if (!document) {
      res.status(404).json({
        success: false,
        message: "Document not found"
      });
      return;
    }

    // Step 5: Return document
    res.status(200).json({
      success: true,
      document
    });

  } catch (error) {
    console.error("Get document by ID error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve document"
    });
  }
};

export const getAllDocuments = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    // Fetch all documents from MongoDB
    const documents = await DocumentModel.find().sort({
      createdAt: -1
    });

    // Send response
    res.status(200).json({
      success: true,
      count: documents.length,
      documents
    });

  } catch (error) {
    console.error("Get all documents error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve documents"
    });
  }
};
