export type ModelTier =
  | "frontier"
  | "mid"
  | "small";

export type ModelPricing = {
  id: string;
  name: string;
  provider: string;
  tier: ModelTier;

  inputPerMillion: number;
  outputPerMillion: number;

  cachedInputPerMillion?: number;

  batchInputPerMillion?: number;
  batchOutputPerMillion?: number;

  supportsCaching: boolean;
  supportsBatch: boolean;
};

export const PROVIDERS = [
  {
    id: "openai",
    name: "OpenAI",
  },
  {
    id: "anthropic",
    name: "Anthropic",
  },
  {
    id: "google",
    name: "Google Gemini",
  },
  {
    id: "mistral",
    name: "Mistral",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
  },
  {
    id: "together",
    name: "Together AI",
  },
];

export const MODEL_PRICING: ModelPricing[] = [

  /* -----------------------------------------
     OPENAI
  ----------------------------------------- */

  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    tier: "frontier",
    inputPerMillion: 8,
    outputPerMillion: 40,
    cachedInputPerMillion: 0.4,
    batchInputPerMillion: 4,
    batchOutputPerMillion: 20,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    tier: "mid",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.1,
    batchInputPerMillion: 1,
    batchOutputPerMillion: 5,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "openai",
    tier: "mid",
    inputPerMillion: 1,
    outputPerMillion: 5,
    cachedInputPerMillion: 0.05,
    batchInputPerMillion: 0.5,
    batchOutputPerMillion: 2.5,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    tier: "small",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.01,
    batchInputPerMillion: 0.05,
    batchOutputPerMillion: 0.25,
    supportsCaching: true,
    supportsBatch: true,
  },


  /* -----------------------------------------
     ANTHROPIC
  ----------------------------------------- */

  {
    id: "claude-opus-5.6",
    name: "Claude Opus 5.6",
    provider: "anthropic",
    tier: "frontier",
    inputPerMillion: 4,
    outputPerMillion: 20,
    cachedInputPerMillion: 0.4,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "claude-sonnet-5.6",
    name: "Claude Sonnet 5.6",
    provider: "anthropic",
    tier: "mid",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.1,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    tier: "small",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.01,
    supportsCaching: true,
    supportsBatch: true,
  },


  /* -----------------------------------------
     GOOGLE GEMINI
  ----------------------------------------- */

  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "google",
    tier: "frontier",
    inputPerMillion: 2,
    outputPerMillion: 12,
    cachedInputPerMillion: 0.2,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "gemini-helium",
    name: "Gemini Helium",
    provider: "google",
    tier: "mid",
    inputPerMillion: 1,
    outputPerMillion: 6,
    cachedInputPerMillion: 0.1,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "gemini-flash-lite",
    name: "Gemini Flash Lite",
    provider: "google",
    tier: "small",
    inputPerMillion: 0.1,
    outputPerMillion: 0.4,
    cachedInputPerMillion: 0.025,
    supportsCaching: true,
    supportsBatch: true,
  },


  /* -----------------------------------------
     MISTRAL
  ----------------------------------------- */

  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    tier: "frontier",
    inputPerMillion: 0.7,
    outputPerMillion: 2.1,
    cachedInputPerMillion: 0.07,
    supportsCaching: true,
    supportsBatch: true,
  },

  {
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "mistral",
    tier: "mid",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    supportsCaching: false,
    supportsBatch: true,
  },

  {
    id: "mistral-5-nano",
    name: "Mistral 5 Nano",
    provider: "mistral",
    tier: "small",
    inputPerMillion: 0.105,
    outputPerMillion: 0.3,
    cachedInputPerMillion: 0.0125,
    supportsCaching: true,
    supportsBatch: true,
  },


  /* -----------------------------------------
     DEEPSEEK
  ----------------------------------------- */

  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    tier: "frontier",
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    cachedInputPerMillion: 0.044,
    supportsCaching: true,
    supportsBatch: false,
  },

  {
    id: "deepseek-v4.1-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    tier: "small",
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cachedInputPerMillion: 0.006,
    supportsCaching: true,
    supportsBatch: false,
  },


  /* -----------------------------------------
     TOGETHER AI
     Hosted open-weight provider
  ----------------------------------------- */

  {
    id: "together-kimi-k3.1-pro",
    name: "Kimi K3.1 Pro",
    provider: "together",
    tier: "frontier",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.2,
    supportsCaching: true,
    supportsBatch: false,
  },

  {
    id: "together-glm-5.3",
    name: "GLM-5.3",
    provider: "together",
    tier: "mid",
    inputPerMillion: 1.26,
    outputPerMillion: 3.96,
    cachedInputPerMillion: 0.234,
    supportsCaching: true,
    supportsBatch: false,
  },

  {
    id: "together-glm-5.3-flash",
    name: "GLM-5.3 Flash",
    provider: "together",
    tier: "small",
    inputPerMillion: 0.15,
    outputPerMillion: 0.5,
    cachedInputPerMillion: 0.03,
    supportsCaching: true,
    supportsBatch: false,
  },
];


/* -----------------------------------------
   HELPERS
----------------------------------------- */

export function getModelsByProvider(
  provider: string
): ModelPricing[] {
  return MODEL_PRICING.filter(
    (model) => model.provider === provider
  );
}

export function getModelById(
  modelId: string
): ModelPricing | undefined {
  return MODEL_PRICING.find(
    (model) => model.id === modelId
  );
}