# MODELENS Pricing Sources

## Purpose

MODELENS uses provider-published pricing as the source of truth for token costs and optimization calculations.

Pricing is stored in the application's model pricing configuration and is used deterministically by the cost engine.

The LLM is not used to determine or estimate prices.

---

## Official Pricing Sources

### OpenAI

Official API pricing:

https://developers.openai.com/api/docs/pricing

OpenAI pricing provides standard input and output token prices and also documents prompt caching and other processing options.

MODELENS uses the provider's published token pricing when calculating OpenAI workload costs.

---

### Anthropic

Official API pricing:

https://www.anthropic.com/pricing

Anthropic publishes model-level API pricing for input and output tokens, including applicable prompt caching pricing.

MODELENS uses the published pricing when calculating Anthropic workload costs.

---

### Google Gemini

Official Gemini API pricing:

https://ai.google.dev/gemini-api/docs/pricing

Google publishes Gemini API pricing for input and output tokens and applicable caching or batch-processing options.

MODELENS uses the published Gemini API pricing for its calculations.

---

### Mistral

Official Mistral API pricing:

https://docs.mistral.ai/inference/pricing

Mistral publishes model-level input, cached-input, and output token prices.

MODELENS uses these published prices for Mistral workloads.

---

### DeepSeek

Official DeepSeek API pricing:

https://api-docs.deepseek.com/quick_start/pricing/

DeepSeek publishes input, cached-input, and output token pricing.

Some DeepSeek pricing varies by peak and off-peak processing periods. MODELENS uses the configured pricing assumptions documented in the application rather than allowing the LLM to invent a price.

---

### Together AI

Official Together AI pricing:

https://www.together.ai/pricing

Together AI publishes serverless inference pricing by model, including input, cached-input, and output token prices where supported.

MODELENS uses Together AI as its hosted open-weight provider.

---

## Pricing Units

MODELENS stores token prices per one million tokens.

The basic token cost calculation is:

cost = (input tokens / 1,000,000 × input price) + (output tokens / 1,000,000 × output price)

For workloads with applicable cached input, the cache-eligible portion is calculated using the provider's cached-input price.

For workloads eligible for batch processing, the batch pricing configured for the model is applied only to the portion of requests that can wait for batch processing.

---

## Pricing Assumptions

Provider pricing can change over time.

The prices stored in MODELENS are therefore treated as a versioned application snapshot rather than a claim that prices are permanently fixed.

When provider pricing changes, the application's pricing configuration should be reviewed and updated.

The pricing source URLs in this document should also be checked during those updates.

---

## Optimization Rules

MODELENS applies pricing levers deterministically.

The cost engine may consider:

1. Model selection
2. Prompt caching
3. Batch processing
4. Routing where supported
5. Meterline committed capacity where applicable

The same savings benefit must not be counted twice.

The optimized cost is calculated from the resulting pricing configuration after eligible optimizations are applied.

---

## Transparency

Each recommendation shown in the results should be explainable using the configured model tier and pricing data.

The application should never present an LLM-generated price as an authoritative provider price.

If pricing information is unavailable or uncertain, MODELENS should avoid inventing a number and should clearly communicate the limitation.

---

## Last Reviewed

December 2026