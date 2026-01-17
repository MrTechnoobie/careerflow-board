import { z } from "zod";
import { JOB_STATUSES, LIMITS } from "../constants";
import type { JobStatus } from "../constants";

const emptyStringToUndefined = z.literal("").transform(() => undefined);

const optionalUrl = z
  .union([z.string().url(), emptyStringToUndefined])
  .optional()
  .or(z.undefined());

const optionalString = (max: number) =>
  z
    .string()
    .max(max)
    .trim()
    .transform(val => val === "" ? undefined : val)
    .optional()
    .or(z.undefined());

export const jobSchema = z.object({
  title: z.string().min(1).max(LIMITS.TITLE_MAX).trim(),
  company: z.string().min(1).max(LIMITS.COMPANY_MAX).trim(),
  url: optionalUrl,
  description: optionalString(LIMITS.DESCRIPTION_MAX),
  status: z.enum(JOB_STATUSES as [string, ...string[]]) as z.ZodType<JobStatus>,
  tags: z.array(z.string().max(LIMITS.TAG_MAX)).optional(),
  location: optionalString(LIMITS.LOCATION_MAX),
});

export const updateJobSchema = z.object({
  title: z.string().min(1).max(LIMITS.TITLE_MAX).trim().optional(),
  company: z.string().min(1).max(LIMITS.COMPANY_MAX).trim().optional(),
  url: optionalUrl,
  description: optionalString(LIMITS.DESCRIPTION_MAX),
  status: z.enum(JOB_STATUSES as [string, ...string[]]).optional() as z.ZodType<JobStatus | undefined>,
  tags: z.array(z.string().max(LIMITS.TAG_MAX)).optional(),
  location: optionalString(LIMITS.LOCATION_MAX),
});

export const moveJobSchema = z.object({
  status: z.enum(JOB_STATUSES as [string, ...string[]]) as z.ZodType<JobStatus>,
  order: z.number().nonnegative().finite(),
});

export type JobInput = z.infer<typeof jobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type MoveJobInput = z.infer<typeof moveJobSchema>;