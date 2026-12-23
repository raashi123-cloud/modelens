export type Workload = {
  id: string;
  provider: string;
  model: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: string;
  qualityRequirement: string;
  repeatedPrefixShare: number;
  batchWaitShare: number;
  inferredFields?: string[];
};

export function createWorkload(): Workload {
  return {
    id: crypto.randomUUID(),
    provider: "",
    model: "",
    requestsPerMonth: 0,
    inputTokens: 0,
    outputTokens: 0,
    taskType: "",
    qualityRequirement: "",
    repeatedPrefixShare: 0,
    batchWaitShare: 0,
    inferredFields: [],
  };
}