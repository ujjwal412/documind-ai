import type { Request, Response } from "express";

export const healthCheck = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: "DocuMind AI backend is running",
    timestamp: new Date().toISOString()
  });
};
export const uploadDocument = (req: Request, res: Response): void => {
   
};
