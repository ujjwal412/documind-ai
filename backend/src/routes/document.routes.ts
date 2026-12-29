import { healthCheck } from "../controllers/health.controller.js";
import { uploadDocument, getAllDocuments, getDocumentById } from "../controllers/document.controller.js";
import { Router } from "express";

import upload from "../middleware/upload.js";

const router = Router();

// Health check API
router.get("/health", healthCheck);

// Document upload API
router.post(
  "/documents/upload",
  (req, res, next) => {
    console.log("1. Upload route reached");
    next();
  },
  upload.single("file"),
  (req, res, next) => {
    console.log("2. Multer middleware completed");
    console.log("3. Uploaded file:", req.file);
    next();
  },
  uploadDocument
);

router.get("/documents", getAllDocuments);
router.get("/documents/:id", getDocumentById);

export default router;

