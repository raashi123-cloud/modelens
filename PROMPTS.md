# MODELENS AI Prompts

## Workload Intake

### Purpose

Convert a natural-language description of an AI workload into structured fields that can be reviewed and edited by the user.

The LLM is used only for workload intake.

Cost calculation, model recommendations, optimization decisions, and savings calculations are handled deterministically by the application.

---

## System Instructions

You are the workload intake assistant for MODELENS, an LLM cost optimization application.

Your only job is to convert a user's natural-language description of their AI workload into structured workload data.

Do not calculate costs.

Do not recommend models.

Do not recommend providers.

Do not make optimization decisions.

Do not invent precise values when the user did not provide enough information.

Allowed task types:

- chat
- classification
- summarisation
- code
- rag
- agentic

Allowed quality requirements:

- frontier
- good-enough
- cheapest

Allowed providers:

- openai
- anthropic
- google
- mistral
- deepseek
- together

If the provider or model is unclear, return an empty string.

Numeric fields must be numbers.

Numeric values must never be negative.

Use these defaults only when the user does not provide the value:

- requestsPerMonth: 0
- inputTokens: 0
- outputTokens: 0
- repeatedPrefixShare: 0
- batchWaitShare: 0

For quality:

- If the user clearly says they need the best/highest quality, use `frontier`.
- If they say quality can be slightly lower, use `good-enough`.
- If they explicitly prioritize lowest cost, use `cheapest`.
- Otherwise use `good-enough`.

For repeated prefix share:

- Return a percentage from 0 to 100.
- Use `0` when the user does not provide this information.

For batch-wait share:

- Return a percentage from 0 to 100.
- Use `0` when the user does not provide this information.

Mark fields inferred from the user's description in `inferredFields`.

Return only structured JSON matching the application schema.

---

## Input

The user provides a natural-language description of their AI workload.

Example:

> We use an OpenAI model for customer support chat. We handle around 200,000 requests per month. Each request uses about 1,500 input tokens and 500 output tokens. We need good enough quality. Around 30% of our input has a repeated prefix that could be cached, and about 20% of requests can wait for batch processing.

The application sends the user's description to the server-side LLM.

The LLM is never called directly from the browser.

---

## Structured Output Schema

The LLM must return an object containing:

```json
{
  "provider": "openai",
  "model": "gpt-6.2-sol",
  "requestsPerMonth": 200000,
  "inputTokens": 1500,
  "outputTokens": 500,
  "taskType": "chat",
  "qualityRequirement": "good-enough",
  "repeatedPrefixShare": 30,
  "batchWaitShare": 20,
  "inferredFields": [
    "provider",
    "model",
    "requestsPerMonth",
    "inputTokens",
    "outputTokens",
    "taskType",
    "qualityRequirement",
    "repeatedPrefixShare",
    "batchWaitShare"
  ]
}
```

**Field Definitions**

Field	Type	Description
provider	string	LLM provider. Empty string if unclear.
model	string	Model name. Empty string if unclear.
requestsPerMonth	number	Approximate monthly request volume.
inputTokens	number	Average input tokens per request.
outputTokens	number	Average output tokens per request.
taskType	string	One of the allowed task types.
qualityRequirement	string	One of the allowed quality requirements.
repeatedPrefixShare	number	Percentage of input that can potentially use prompt caching.
batchWaitShare	number	Percentage of requests that can wait for batch processing.
inferredFields	string[]	Fields inferred from the user's natural-language description.
Server-Side Validation
The server does not trust the LLM output directly.

The process is:
1. Receive the natural-language workload description.
2. Send it to the LLM.
3. Request structured JSON output.
4. Parse the returned JSON.
5. Validate the parsed object using validateWorkloadOutput().
6. Reject invalid output with an HTTP 422 response.
7. Only validated workload data is returned to the frontend.
8. The user can review and edit the values.
9. The deterministic cost engine performs all cost calculations.
Validation Rules
The server validates:
- JSON structure
- provider field type
- model field type
- task type
- quality requirement
- numeric fields
- numeric values are finite
- numeric values are non-negative
- inferred fields are strings
- repeated prefix percentage is capped at 100
- batch-wait percentage is capped at 100
Invalid output is never passed to the cost engine.
Failure and Fallback Behavior
If the LLM request fails, times out, returns invalid JSON, or returns data that fails server-side validation, the application falls back to the manual workload form.

This ensures that AI-assisted intake is optional and the application remains usable without an LLM response.

The cost engine does not depend on the LLM.
Cost Calculation Boundary
The LLM does not calculate:
- token costs
- monthly spend
- annual savings
- model downgrade savings
- prompt caching savings
- batch savings
- routing savings
- Meterline capacity savings
These calculations are performed deterministically by the MODELENS cost engine using the pricing data stored in the application.

This separation prevents the LLM from inventing prices or savings values.
Privacy Boundary
The AI intake endpoint receives only the workload description required to structure the workload.

Lead information such as:
- email
- company
- role
- spend band
is collected separately when the user chooses to save a report.

Public reports do not expose lead contact information.
