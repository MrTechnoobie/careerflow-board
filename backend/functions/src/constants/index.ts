export const JOB_STATUS = {
  SAVED: "Saved",
  APPLIED: "Applied",
  INTERVIEWING: "Interviewing",
  OFFER: "Offer",
  REJECTED: "Rejected",
} as const;

export const JOB_STATUSES = Object.values(JOB_STATUS);

export const LIMITS = {
  TITLE_MAX: 200,
  COMPANY_MAX: 200,
  DESCRIPTION_MAX: 2000,
  LOCATION_MAX: 200,
  URL_MAX: 500,
  TAG_MAX: 50,
  BODY_SIZE: "1mb",
  JOBS_PER_PAGE: 50,
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

export type JobStatus = typeof JOB_STATUS[keyof typeof JOB_STATUS];
