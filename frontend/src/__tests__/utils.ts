import { Job } from '../types/Job';

export const mockJob: Job = {
  id: '1',
  title: 'Software Engineer',
  company: 'Tech Corp',
  url: 'https://example.com',
  description: 'Great opportunity',
  status: 'Saved',
  tags: ['Remote', 'Full-time'],
  location: 'San Francisco, CA',
  order: Date.now(),
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const mockJobs: Job[] = [
  { ...mockJob, id: '1', status: 'Saved' },
  { ...mockJob, id: '2', status: 'Applied', title: 'Frontend Developer' },
  { ...mockJob, id: '3', status: 'Interviewing', title: 'Backend Engineer' },
];

export const mockApiResponse = {
  success: true,
  data: mockJobs,
};