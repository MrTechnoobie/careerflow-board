import { jobSchema, moveJobSchema } from '../../validations/job.schema';

describe('Job Schema Validation', () => {
  describe('jobSchema', () => {
    it('should validate valid job data', () => {
      const validJob = {
        title: 'Software Engineer',
        company: 'Tech Corp',
        url: 'https://example.com',
        description: 'Great job',
        status: 'Saved',
        tags: ['Remote'],
        location: 'SF'
      };

      const result = jobSchema.safeParse(validJob);
      expect(result.success).toBe(true);
    });

    it('should require title and company', () => {
      const invalidJob = {
        url: 'https://example.com',
        status: 'Saved'
      };

      const result = jobSchema.safeParse(invalidJob);
      expect(result.success).toBe(false);
    });

    it('should validate status enum', () => {
      const invalidStatus = {
        title: 'Engineer',
        company: 'Corp',
        status: 'InvalidStatus'
      };

      const result = jobSchema.safeParse(invalidStatus);
      expect(result.success).toBe(false);
    });

    it('should handle optional URL', () => {
      const jobWithoutUrl = {
        title: 'Engineer',
        company: 'Corp',
        status: 'Saved'
      };

      const result = jobSchema.safeParse(jobWithoutUrl);
      expect(result.success).toBe(true);
    });

    it('should validate URL format', () => {
      const invalidUrl = {
        title: 'Engineer',
        company: 'Corp',
        status: 'Saved',
        url: 'not-a-url'
      };

      const result = jobSchema.safeParse(invalidUrl);
      expect(result.success).toBe(false);
    });
  });

  describe('moveJobSchema', () => {
    it('should validate move data', () => {
      const validMove = {
        status: 'Applied',
        order: 123456789
      };

      const result = moveJobSchema.safeParse(validMove);
      expect(result.success).toBe(true);
    });

    it('should require positive order', () => {
      const invalidMove = {
        status: 'Applied',
        order: -1
      };

      const result = moveJobSchema.safeParse(invalidMove);
      expect(result.success).toBe(false);
    });
  });
});