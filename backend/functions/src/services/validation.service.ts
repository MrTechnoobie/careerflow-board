import { db } from "../config/firebase";
import { logger } from "../utils/logger";

export const validateJobData = async (userId: string, jobId: string): Promise<boolean> => {
  try {
    const jobDoc = await db.collection("users").doc(userId).collection("jobs").doc(jobId).get();
    
    if (!jobDoc.exists) {
      return false;
    }
    
    const data = jobDoc.data();
    const requiredFields = ['title', 'company', 'status', 'order', 'createdAt', 'updatedAt'];
    
    return requiredFields.every(field => data?.[field] !== undefined);
  } catch (error) {
    logger.error("Job validation failed", { userId, jobId, error: error as Error });
    return false;
  }
};

export const cleanupOrphanedJobs = async (userId: string): Promise<number> => {
  try {
    const jobs = await db.collection("users").doc(userId).collection("jobs").get();
    let cleaned = 0;
    
    const batch = db.batch();
    
    jobs.docs.forEach(doc => {
      const data = doc.data();
      if (!data.title || !data.company || !data.status) {
        batch.delete(doc.ref);
        cleaned++;
      }
    });
    
    if (cleaned > 0) {
      await batch.commit();
      logger.info(`Cleaned up ${cleaned} orphaned jobs`, { userId });
    }
    
    return cleaned;
  } catch (error) {
    logger.error("Cleanup failed", { userId, error: error as Error });
    return 0;
  }
};