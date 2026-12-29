
import mongoose, { Schema, Document } from "mongoose";

// 1. Define the structure of each text chunk
export interface ITextChunk {
  chunkIndex: number;
  content: string;
  embedding: number[];
}

// 2. Define the document structure
export interface IDocument extends Document {
  originalName: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  extractedText: string;
  chunks: ITextChunk[];
  status: "uploaded" | "processed" | "failed";

  createdAt: Date;
  updatedAt: Date;
}

// 3. Create the chunk schema
const chunkSchema = new Schema<ITextChunk>(
  {
    chunkIndex: {
      type: Number,
      required: true
    },

    content: {
      type: String,
      required: true
    },

    embedding: {
      type: [Number],
      default: []
    }
  },
  {
    _id: false
  }
);

// 4. Create the document schema
const documentSchema = new Schema<IDocument>(
  {
    originalName: {
      type: String,
      required: true
    },

    fileName: {
      type: String,
      required: true
    },

    filePath: {
      type: String,
      required: true
    },

    mimeType: {
      type: String,
      required: true
    },

    fileSize: {
      type: Number,
      required: true
    },

    extractedText: {
      type: String,
      default: ""
    },

    chunks: {
      type: [chunkSchema],
      default: []
    },

    status: {
      type: String,
      enum: ["uploaded", "processed", "failed"],
      default: "uploaded"
    }
  },
  {
    timestamps: true
  }
);

// 5. Export the model
export const DocumentModel = mongoose.model<IDocument>(
  "Document",
  documentSchema
);

