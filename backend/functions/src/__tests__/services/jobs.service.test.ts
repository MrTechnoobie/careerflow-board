import * as service from '../../services/jobs.service';
import { createMockJob } from '../utils';

const TEST_USER_ID = 'test-user';

describe('Jobs Service', () => {
  describe('createJob', () => {
    it('should create a job with generated order', async () => {
      const jobData = createMockJob();
      const jobId = await service.createJob(TEST_USER_ID, jobData);
      
      expect(jobId).toBeDefined();
      expect(typeof jobId).toBe('string');
      
      const created = await service.getJobById(TEST_USER_ID, jobId);
      expect(created?.title).toBe(jobData.title);
      expect(created?.company).toBe(jobData.company);
      expect(created?.order).toBeDefined();
    });
  });

  describe('getJobs', () => {
    it('should return jobs ordered by order desc', async () => {
      await service.createJob(TEST_USER_ID, createMockJob({ order: 100 }));
      await service.createJob(TEST_USER_ID, createMockJob({ order: 200 }));
      
      const jobs = await service.getJobs(TEST_USER_ID);
      
      expect(jobs).toHaveLength(2);
      expect(jobs[0].order).toBeGreaterThan(jobs[1].order);
    });

    it('should return empty array for user with no jobs', async () => {
      const jobs = await service.getJobs('empty-user');
      expect(jobs).toEqual([]);
    });
  });

  describe('moveJob', () => {
    it('should update job status and order', async () => {
      const jobId = await service.createJob(TEST_USER_ID, createMockJob({ status: 'Saved' }));
      
      await service.moveJob(TEST_USER_ID, jobId, 'Applied', 500);
      
      const updated = await service.getJobById(TEST_USER_ID, jobId);
      expect(updated?.status).toBe('Applied');
      expect(updated?.order).toBe(500);
    });

    it('should throw error for non-existent job', async () => {
      await expect(
        service.moveJob(TEST_USER_ID, 'non-existent', 'Applied', 500)
      ).rejects.toThrow('Job not found');
    });
  });

  describe('deleteJob', () => {
    it('should delete existing job', async () => {
      const jobId = await service.createJob(TEST_USER_ID, createMockJob());
      
      await service.deleteJob(TEST_USER_ID, jobId);
      
      const deleted = await service.getJobById(TEST_USER_ID, jobId);
      expect(deleted).toBeNull();
    });

    it('should throw error for non-existent job', async () => {
      await expect(
        service.deleteJob(TEST_USER_ID, 'non-existent')
      ).rejects.toThrow('Job not found');
    });
  });
});