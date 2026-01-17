import axios from "axios";
import { Job } from "../types/Job";

const API_BASE = import.meta.env.DEV 
  ? import.meta.env.VITE_API_BASE_URL_DEV || "http://localhost:5001/careerflow-kanban/us-central1/api"
  : import.meta.env.VITE_API_BASE_URL_PROD || "https://us-central1-careerflow-kanban.cloudfunctions.net/api";

const getUserId = (): string => {
  let userId = localStorage.getItem('careerflow_user_id');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('careerflow_user_id', userId);
  }
  return userId;
};

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: {
    'x-user-id': getUserId()
  }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', {
      status: error.response?.status,
      message: error.message,
      url: error.config?.url
    });
    return Promise.reject(error);
  }
);

export const fetchJobs = () =>
  api.get<{ success: boolean; data: Job[] }>("/jobs").then(res => res.data.data);

export const createJob = (data: Partial<Job>) =>
  api.post<{ success: boolean; data: { id: string } }>("/jobs", data).then(res => res.data);

export const updateJob = (id: string, data: Partial<Job>) =>
  api.patch<{ success: boolean; message: string }>(`/jobs/${id}`, data).then(res => res.data);

export const moveJob = (id: string, status: string, order: number) =>
  api.patch<{ success: boolean; message: string }>(`/jobs/${id}/move`, { status, order }).then(res => res.data);

export const deleteJob = (id: string) =>
  api.delete<{ success: boolean; message: string }>(`/jobs/${id}`).then(res => res.data);

export const checkHealth = () =>
  api.get("/health").then(res => res.data);
