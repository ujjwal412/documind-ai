
import type { Request, Response } from "express";
import { searchDocuments } from "../services/vector-search.service.js";

export const searchController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { query } = req.body;

    // Validate the search query
    if (
      typeof query !== "string" ||
      !query.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid search query"
      });
      return;
    }

    // Perform semantic search
    const results = await searchDocuments(query.trim(), 5);

    res.status(200).json({
      success: true,
      message: "Semantic search completed successfully",
      count: results.length,
      results
    });

  } catch (error) {
    console.error("Search error:", error);

    res.status(500).json({
      success: false,
      message: "Semantic search failed"
    });
  }
};
