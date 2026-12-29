
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { rateLimit } from "express-rate-limit";
import { connectDB } from "./config/database.js";

import { PORT } from "./config/config.routes.js";
import router from "./routes/document.routes.js";

// Load environment variables
dotenv.config();

const app = express();

// Security middleware
app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));

// Parse JSON requests
app.use(express.json({ limit: "1mb" }));

// Rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

// Apply rate limiting
app.use("/api", apiLimiter);

// Register API routes
app.use("/api", router);

// Start server
const startServer = async (): Promise<void> => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`DocuMind AI backend running on port ${PORT}`);
  });
};

startServer();

