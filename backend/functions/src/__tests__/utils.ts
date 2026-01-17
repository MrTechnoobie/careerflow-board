import { Job } from '../types';

export const createMockJob = (overrides: Partial<Job> = {}): Omit<Job, 'id'> => ({
  title: 'Software Engineer',
  company: 'Tech Corp',
  url: 'https://example.com/job',
  description: 'Great opportunity',
  status: 'Saved',
  tags: ['Remote', 'Full-time'],
  location: 'San Francisco, CA',
  order: Date.now(),
  ...overrides,
});

export const createMockJobs = (count: number): Omit<Job, 'id'>[] => {
  return Array.from({ length: count }, (_, i) => 
    createMockJob({ 
      title: `Job ${i + 1}`,
      order: Date.now() + i 
    })
  );
};