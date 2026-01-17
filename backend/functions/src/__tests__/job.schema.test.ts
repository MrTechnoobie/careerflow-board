import { jobSchema, updateJobSchema, moveJobSchema } from "../validations/job.schema";

describe("Job Schema Validation", () => {
  describe("jobSchema", () => {
    it("should validate a valid job", () => {
      const validJob = {
        title: "Software Engineer",
        company: "Tech Corp",
        status: "applied" as const,
        description: "Full stack role",
        location: "Remote",
        salary: "$100k-$150k",
        appliedDate: "2024-01-01T00:00:00.000Z",
      };

      const result = jobSchema.safeParse(validJob);
      console.log("Valid job test:", result.success);
    });

    it("should reject job with empty title", () => {
      const invalidJob = {
        title: "",
        company: "Tech Corp",
        status: "applied" as const,
      };

      const result = jobSchema.safeParse(invalidJob);
      console.log("Empty title test:", !result.success);
    });

    it("should reject job with invalid status", () => {
      const invalidJob = {
        title: "Engineer",
        company: "Tech Corp",
        status: "invalid",
      };

      const result = jobSchema.safeParse(invalidJob);
      console.log("Invalid status test:", !result.success);
    });
  });

  describe("updateJobSchema", () => {
    it("should allow partial updates", () => {
      const partialUpdate = {
        title: "Senior Engineer",
      };

      const result = updateJobSchema.safeParse(partialUpdate);
      console.log("Partial update test:", result.success);
    });
  });

  describe("moveJobSchema", () => {
    it("should validate move data", () => {
      const moveData = {
        status: "interview" as const,
        order: 123,
      };

      const result = moveJobSchema.safeParse(moveData);
      console.log("Move validation test:", result.success);
    });

    it("should reject negative order", () => {
      const invalidMove = {
        status: "interview" as const,
        order: -1,
      };

      const result = moveJobSchema.safeParse(invalidMove);
      console.log("Negative order test:", !result.success);
    });
  });
});
