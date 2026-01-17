import { Request, Response } from "express";
import { db } from "../config/firebase";

export const healthCheck = async (req: Request, res: Response) => {
  try {
    // Test database connection
    await db.collection("_health").doc("test").get();
    
    res.status(200).json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || "unknown"
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      error: "Database connection failed"
    });
  }
};