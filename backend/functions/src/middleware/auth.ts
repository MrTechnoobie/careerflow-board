import { Request, Response, NextFunction } from "express";
import { AppError } from "../types";
import { HTTP_STATUS } from "../constants";
import { randomBytes } from "crypto";

export interface AuthenticatedRequest extends Request {
  userId: string;
}

const generateUserId = (): string => {
  return `user_${randomBytes(8).toString('hex')}`;
};

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  let userId = req.headers['x-user-id'] as string;
  
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    userId = generateUserId();
  } else {
    const sanitizedUserId = userId.trim();
    if (sanitizedUserId.length > 128 || !/^[a-zA-Z0-9_-]+$/.test(sanitizedUserId)) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid User ID format");
    }
    userId = sanitizedUserId;
  }
  
  (req as AuthenticatedRequest).userId = userId;
  next();
};