import { useEffect, useState, useCallback } from "react";
import { Job } from "../types/Job";
import { fetchJobs } from "../api/jobsApi";
import { logger } from "../utils/logger";
import { db } from "../firebase";
import { collection, query, orderBy, onSnapshot, Timestamp } from "firebase/firestore";

const getUserId = (): string => {
  let userId = localStorage.getItem('careerflow_user_id');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('careerflow_user_id', userId);
  }
  return userId;
};

const convertFirestoreJob = (doc: any): Job => {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
    updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt,
  };
};

export const useJobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    try {
      const data = await fetchJobs();
      setJobs(data);
      setError(null);
    } catch (err: unknown) {
      logger.error('Failed to load jobs:', err);
      let errorMessage = "Failed to load jobs";
      if (err && typeof err === 'object' && 'code' in err) {
        const axiosError = err as { code?: string; message?: string; response?: { status?: number; data?: { error?: string } } };
        if (axiosError.code === 'ERR_NETWORK' || axiosError.code === 'ECONNREFUSED') {
          errorMessage = "Cannot connect to backend server. Please check if the backend is running.";
        } else if (axiosError.response?.data?.error) {
          errorMessage = axiosError.response.data.error;
        }
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) {
      loadJobs();
      return;
    }

    const userId = getUserId();
    const jobsRef = collection(db, 'users', userId, 'jobs');
    const q = query(jobsRef, orderBy('order', 'desc'));

    setLoading(true);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const jobsData = snapshot.docs.map(convertFirestoreJob);
        setJobs(jobsData);
        setError(null);
        setLoading(false);
      },
      (err) => {
        logger.error('Firestore listener error:', err);
        console.log('Falling back to REST API');
        loadJobs();
      }
    );

    return () => unsubscribe();
  }, [loadJobs]);

  return { jobs, loading, error, refetch: loadJobs };
};
