import { Request, Response, NextFunction } from "express";
import * as service from "../services/jobs.service";
import { jobSchema, updateJobSchema, moveJobSchema, JobInput, UpdateJobInput } from "../validations/job.schema";
import { AppError } from "../types";
import { sanitizeObject } from "../utils/sanitize";
import { HTTP_STATUS } from "../constants";
import { AuthenticatedRequest } from "../middleware/auth";

export const createJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req as AuthenticatedRequest;
    const sanitized = sanitizeObject(req.body);
    const parsed: JobInput = jobSchema.parse(sanitized);
    const id = await service.createJob(userId, parsed);
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: { id } });
  } catch (e) {
    next(e);
  }
};

export const getJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req as AuthenticatedRequest;
    const jobs = await service.getJobs(userId);
    res.status(HTTP_STATUS.OK).json({ success: true, data: jobs });
  } catch (e) {
    next(e);
  }
};

export const getJobById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req as AuthenticatedRequest;
    const job = await service.getJobById(userId, req.params.id as string);
    if (!job) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Job not found");
    }
    res.status(HTTP_STATUS.OK).json({ success: true, data: job });
  } catch (e) {
    next(e);
  }
};

export const updateJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req as AuthenticatedRequest;
    const sanitized = sanitizeObject(req.body);
    const parsed: UpdateJobInput = updateJobSchema.parse(sanitized);
    if (Object.keys(parsed).length === 0) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "No valid fields to update");
    }
    await service.updateJob(userId, req.params.id as string, parsed);
    res.status(HTTP_STATUS.OK).json({ success: true, message: "Job updated successfully" });
  } catch (e) {
    next(e);
  }
};

export const deleteJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req as AuthenticatedRequest;
    await service.deleteJob(userId, req.params.id as string);
    res.status(HTTP_STATUS.OK).json({ success: true, message: "Job deleted successfully" });
  } catch (e) {
    next(e);
  }
};

export const moveJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { userId } = req as AuthenticatedRequest;
    const { status, order } = moveJobSchema.parse(req.body);
    await service.moveJob(userId, req.params.id as string, status, order);
    res.status(HTTP_STATUS.OK).json({ success: true, message: "Job moved successfully" });
  } catch (e) {
    next(e);
  }
};
