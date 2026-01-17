import { db } from "../config/firebase";
import { Job } from "../types";
import { AppError } from "../types";
import { FieldValue } from "firebase-admin/firestore";
import { HTTP_STATUS } from "../constants";
import { convertTimestamp } from "../utils/dateUtils";

const collection = (userId: string) =>
  db.collection("users").doc(userId).collection("jobs");

const generateOrder = (): number => {
  return Date.now() + Math.random();
};

/**
 * Creates a new job for a user (added to top of column)
 * @param userId - The user's unique identifier
 * @param data - Job data to create
 * @returns The created job's ID
 */
export const createJob = async (userId: string, data: Omit<Job, "id" | "order" | "createdAt" | "updatedAt">): Promise<string> => {
  if (data.tags && data.tags.length > 20) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, "Too many tags (max 20)");
  }
  
  const ref = collection(userId).doc();
  await ref.set({
    ...data,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    order: generateOrder(),
  });
  return ref.id;
};

/**
 * Retrieves all jobs for a user, ordered by order field descending (newest first)
 * @param userId - The user's unique identifier
 * @returns Array of jobs
 */
export const getJobs = async (userId: string, limit: number = 100): Promise<Job[]> => {
  const snap = await collection(userId).orderBy("order", "desc").limit(limit).get();
  return snap.docs.map(d => {
    const data = d.data();
    return { 
      id: d.id, 
      ...data,
      createdAt: convertTimestamp(data.createdAt),
      updatedAt: convertTimestamp(data.updatedAt),
    } as Job;
  });
};

/**
 * Retrieves a single job by ID
 * @param userId - The user's unique identifier
 * @param id - The job's ID
 * @returns Job data or null if not found
 */
export const getJobById = async (userId: string, id: string): Promise<Job | null> => {
  const doc = await collection(userId).doc(id).get();
  if (!doc.exists) {
    return null;
  }
  const data = doc.data()!;
  return { 
    id: doc.id, 
    ...data,
    createdAt: convertTimestamp(data.createdAt),
    updatedAt: convertTimestamp(data.updatedAt),
  } as Job;
};

/**
 * Updates an existing job
 * @param userId - The user's unique identifier
 * @param id - The job's ID
 * @param data - Partial job data to update
 * @throws AppError if job not found
 */
export const updateJob = async (userId: string, id: string, data: Partial<Omit<Job, "id" | "order" | "createdAt" | "updatedAt">>): Promise<void> => {
  const docRef = collection(userId).doc(id);
  const doc = await docRef.get();
  
  if (!doc.exists) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, "Job not found");
  }
  
  await docRef.update({
    ...data,
    updatedAt: FieldValue.serverTimestamp(),
  });
};

/**
 * Deletes a job
 * @param userId - The user's unique identifier
 * @param id - The job's ID
 * @throws AppError if job not found
 */
export const deleteJob = async (userId: string, id: string): Promise<void> => {
  const docRef = collection(userId).doc(id);
  const doc = await docRef.get();
  
  if (!doc.exists) {
    throw new AppError(HTTP_STATUS.NOT_FOUND, "Job not found");
  }
  
  await docRef.delete();
};

/**
 * Moves a job to a new status and order (uses transaction for atomicity)
 * @param userId - The user's unique identifier
 * @param id - The job's ID
 * @param status - New status
 * @param order - New order position
 * @throws AppError if job not found
 */
export const moveJob = async (
  userId: string,
  id: string,
  status: string,
  order: number
): Promise<void> => {
  if (order < 0 || !Number.isFinite(order)) {
    throw new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid order value");
  }
  
  const docRef = collection(userId).doc(id);
  
  await db.runTransaction(async (transaction) => {
    const doc = await transaction.get(docRef);
    if (!doc.exists) {
      throw new AppError(HTTP_STATUS.NOT_FOUND, "Job not found");
    }
    transaction.update(docRef, {
      status,
      order,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
};
