export type Status =
  | "Saved"
  | "Applied"
  | "Interviewing"
  | "Offer"
  | "Rejected";

export interface Job {
  id: string;
  title: string;
  company: string;
  url?: string;
  description?: string;
  status: Status;
  tags?: string[];
  location?: string;
  order: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}
