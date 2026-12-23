import {
  describe,
  expect,
  it,
} from "vitest";

import {
  validateWorkloadOutput,
} from "./workloadValidation";


/* -----------------------------------------
   VALID AI OUTPUT
----------------------------------------- */

const validAIWorkload = {
  provider: "openai",
  model: "gpt-6.2-sol",

  requestsPerMonth: 200_000,

  inputTokens: 1_500,
  outputTokens: 500,

  taskType: "chat",

  qualityRequirement:
    "good-enough",

  repeatedPrefixShare: 30,

  batchWaitShare: 20,

  inferredFields: [
    "provider",
    "model",
    "requestsPerMonth",
    "inputTokens",
    "outputTokens",
    "taskType",
    "qualityRequirement",
    "repeatedPrefixShare",
    "batchWaitShare",
  ],
};


/* -----------------------------------------
   LLM OUTPUT VALIDATION
----------------------------------------- */

describe(
  "AI workload output validation",
  () => {

    it(
      "rejects an invalid task type",
      () => {

        const invalidOutput = {
          ...validAIWorkload,

          taskType:
            "random-task",
        };

        const result =
          validateWorkloadOutput(
            invalidOutput
          );

        expect(
          result.valid
        ).toBe(false);

        if (!result.valid) {
          expect(
            result.error
          ).toBe(
            "Invalid task type returned by AI."
          );
        }
      }
    );


    it(
      "rejects an invalid numeric value",
      () => {

        const invalidOutput = {
          ...validAIWorkload,

          requestsPerMonth:
            -5000,
        };

        const result =
          validateWorkloadOutput(
            invalidOutput
          );

        expect(
          result.valid
        ).toBe(false);

        if (!result.valid) {
          expect(
            result.error
          ).toBe(
            "Invalid numeric value for requestsPerMonth."
          );
        }
      }
    );


    it(
      "accepts valid AI workload output",
      () => {

        const result =
          validateWorkloadOutput(
            validAIWorkload
          );

        expect(
          result.valid
        ).toBe(true);

        if (result.valid) {
          expect(
            result.workload.provider
          ).toBe("openai");

          expect(
            result.workload.model
          ).toBe("gpt-6.2-sol");

          expect(
            result.workload.requestsPerMonth
          ).toBe(200_000);

          expect(
            result.workload.taskType
          ).toBe("chat");

          expect(
            result.workload.qualityRequirement
          ).toBe("good-enough");
        }
      }
    );

  }
);