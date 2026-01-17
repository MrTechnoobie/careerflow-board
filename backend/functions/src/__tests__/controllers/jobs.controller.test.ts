import request from 'supertest';
import app from '../../app';
import { createMockJob } from '../utils';

describe('Jobs API', () => {
  describe('POST /jobs', () => {
    it('should create a new job', async () => {
      const jobData = createMockJob();
      
      const response = await request(app)
        .post('/jobs')
        .send(jobData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBeDefined();
    });

    it('should validate required fields', async () => {
      const invalidJob = { url: 'https://example.com' };
      
      await request(app)
        .post('/jobs')
        .send(invalidJob)
        .expect(400);
    });
  });

  describe('GET /jobs', () => {
    it('should return all jobs', async () => {
      const response = await request(app)
        .get('/jobs')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('PATCH /jobs/:id/move', () => {
    it('should move job to new status', async () => {
      const jobData = createMockJob();
      const createResponse = await request(app)
        .post('/jobs')
        .send(jobData);

      const jobId = createResponse.body.data.id;
      
      await request(app)
        .patch(`/jobs/${jobId}/move`)
        .send({ status: 'Applied', order: 500 })
        .expect(200);
    });

    it('should return 404 for non-existent job', async () => {
      await request(app)
        .patch('/jobs/non-existent/move')
        .send({ status: 'Applied', order: 500 })
        .expect(404);
    });
  });

  describe('DELETE /jobs/:id', () => {
    it('should delete existing job', async () => {
      const jobData = createMockJob();
      const createResponse = await request(app)
        .post('/jobs')
        .send(jobData);

      const jobId = createResponse.body.data.id;
      
      await request(app)
        .delete(`/jobs/${jobId}`)
        .expect(200);
    });
  });
});