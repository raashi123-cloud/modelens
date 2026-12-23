export const VALID_TASKS = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const VALID_QUALITY = [
  "frontier",
  "good-enough",
  "cheapest",
] as const;

export const VALID_PROVIDERS = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
] as const;

export type AIWorkloadOutput = {
  provider: string;
  model: string;

  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;

  taskType: string;
  qualityRequirement: string;

  repeatedPrefixShare: number;
  batchWaitShare: number;

  inferredFields: string[];
};

export type ValidationResult =
  | {
      valid: true;
      workload: AIWorkloadOutput;
    }
  | {
      valid: false;
      error: string;
    };

export function validateWorkloadOutput(
  value: unknown
): ValidationResult {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return {
      valid: false,
      error: "AI output must be an object.",
    };
  }

  const parsed =
    value as Record<string, unknown>;

  /* -----------------------------------------
     STRING VALIDATION
  ----------------------------------------- */

  if (
    typeof parsed.provider !== "string"
  ) {
    return {
      valid: false,
      error: "Invalid provider.",
    };
  }

  if (
    typeof parsed.model !== "string"
  ) {
    return {
      valid: false,
      error: "Invalid model.",
    };
  }

  /* -----------------------------------------
     TASK VALIDATION
  ----------------------------------------- */

  if (
    typeof parsed.taskType !== "string" ||
    !VALID_TASKS.includes(
      parsed.taskType as
        (typeof VALID_TASKS)[number]
    )
  ) {
    return {
      valid: false,
      error:
        "Invalid task type returned by AI.",
    };
  }

  /* -----------------------------------------
     QUALITY VALIDATION
  ----------------------------------------- */

  if (
    typeof parsed.qualityRequirement !==
      "string" ||
    !VALID_QUALITY.includes(
      parsed.qualityRequirement as
        (typeof VALID_QUALITY)[number]
    )
  ) {
    return {
      valid: false,
      error:
        "Invalid quality requirement returned by AI.",
    };
  }

  /* -----------------------------------------
     NUMERIC VALIDATION
  ----------------------------------------- */

  const numericFields = [
    "requestsPerMonth",
    "inputTokens",
    "outputTokens",
    "repeatedPrefixShare",
    "batchWaitShare",
  ] as const;

  for (
    const field of numericFields
  ) {
    const value =
      parsed[field];

    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      return {
        valid: false,
        error:
          `Invalid numeric value for ${field}.`,
      };
    }
  }

  /* -----------------------------------------
     INFERRED FIELDS
  ----------------------------------------- */

  if (
    !Array.isArray(
      parsed.inferredFields
    ) ||
    !parsed.inferredFields.every(
      (field) =>
        typeof field === "string"
    )
  ) {
    return {
      valid: false,
      error:
        "Invalid inferred fields.",
    };
  }

  /* -----------------------------------------
     NORMALIZE PERCENTAGES
  ----------------------------------------- */

  const repeatedPrefixShare =
    Math.min(
      100,
      parsed.repeatedPrefixShare as number
    );

  const batchWaitShare =
    Math.min(
      100,
      parsed.batchWaitShare as number
    );

  /* -----------------------------------------
     VALID OUTPUT
  ----------------------------------------- */

  return {
    valid: true,

    workload: {
      provider:
        parsed.provider as string,

      model:
        parsed.model as string,

      requestsPerMonth:
        parsed.requestsPerMonth as number,

      inputTokens:
        parsed.inputTokens as number,

      outputTokens:
        parsed.outputTokens as number,

      taskType:
        parsed.taskType as string,

      qualityRequirement:
        parsed.qualityRequirement as string,

      repeatedPrefixShare,

      batchWaitShare,

      inferredFields:
        parsed.inferredFields as string[],
    },
  };
}