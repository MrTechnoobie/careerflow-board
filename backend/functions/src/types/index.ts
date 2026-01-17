import { Timestamp } from "firebase-admin/firestore";
import { JobStatus } from "../constants";

export interface Job {
  id?: string;
  title: string;
  company: string;
  url?: string;
  description?: string;
  status: JobStatus;
  tags?: string[];
  location?: string;
  order: number;
  createdAt?: Timestamp | Date;
  updatedAt?: Timestamp | Date;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  details?: Array<{ field: string; message: string }>;
}

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
