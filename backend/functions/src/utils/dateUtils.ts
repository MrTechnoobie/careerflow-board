import { Timestamp } from "firebase-admin/firestore";

export const convertTimestamp = (timestamp: Timestamp | Date | undefined): Date | undefined => {
  if (!timestamp) return undefined;
  if (timestamp instanceof Date) return timestamp;
  return timestamp.toDate?.() || timestamp;
};
