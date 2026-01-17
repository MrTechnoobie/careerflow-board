import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError } from "../types";
import { HTTP_STATUS } from "../constants";

interface RequestWithId extends Request {
  requestId?: string;
}

export const errorHandler = (err: Error | AppError | ZodError, req: Request, res: Response, next: NextFunction): void => {
  const requestWithId = req as RequestWithId;
  const requestId = requestWithId.requestId || "unknown";
  
  // Handle CORS errors specifically
  if (err.message && err.message.includes('CORS')) {
    console.error(JSON.stringify({
      requestId,
      error: "CORS error",
      message: err.message,
      path: req.path,
      method: req.method,
      origin: req.headers.origin,
      timestamp: new Date().toISOString(),
    }));
    
    res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      error: "CORS policy violation",
      message: "Request blocked by CORS policy",
    });
    return;
  }
  
  console.error(JSON.stringify({
    requestId,
    error: err.message,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  }));

  if (err instanceof ZodError) {
    const errorDetails = err.issues.map((issue) => {
      const path = issue.path.join('.');
      return `${path ? `${path}: ` : ''}${issue.message}`;
    }).join(", ");
    
    res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      error: "Validation error",
      details: errorDetails,
      issues: err.issues.map((issue) => ({
        path: issue.path,
        message: issue.message,
        code: issue.code
      }))
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
    return;
  }

  res.status(HTTP_STATUS.INTERNAL_ERROR).json({
    success: false,
    error: "Internal server error",
  });
};
