# MODELENS Development Log

## Project

MODELENS — AI Cost Optimization

## Development Timeline

### Phase 1 — Project Setup

- Initialized the React + TypeScript + Vite application.
- Set up the frontend page structure and routing.
- Created the initial MODELENS visual direction and landing page.
- Added the initial model pricing data structure.

### Phase 2 — Workload Analysis

- Added manual workload input.
- Added support for multiple AI providers and model tiers.
- Implemented workload validation.
- Added deterministic cost calculation logic.
- Added cost comparison and optimization calculations.

### Phase 3 — AI Workload Intake

- Added an Express backend.
- Integrated server-side OpenAI access.
- Added natural-language workload intake.
- Added structured output validation.
- Added fallback handling when AI intake is unavailable.

A key design decision was to use the LLM for workload intake rather than allowing the LLM to determine pricing or savings calculations.

### Phase 4 — Optimization Features

Implemented optimization calculations for:

- Model routing
- Prompt caching
- Batch processing
- Meterline discount assumptions

Savings calculations were designed to avoid combining incompatible optimization strategies.

### Phase 5 — Results and Reporting

- Added results visualization.
- Added report saving.
- Added public report pages.
- Added transactional email support through Resend.
- Added lead information collection.
- Added report links for users.

### Phase 6 — Reliability and Validation

Added:

- Input validation
- Request body limits
- API rate limiting
- AI daily spend limits
- Unit tests for core utilities
- Environment variable configuration

### Phase 7 — Deployment

- Created a public GitHub repository.
- Deployed the Express backend using Render.
- Deployed the React frontend using Netlify.
- Connected the frontend to the production backend.
- Tested the production workload analysis flow.
- Tested report saving, email delivery, and public report access.

## Current Status

The application is deployed and publicly accessible.

Frontend:

`https://modelens-ai.netlify.app/`

Backend:

`https://modelens-a00q.onrender.com`

Repository:

`https://github.com/raashi123-cloud/modelens`

## Notes

MODELENS was developed as an internship assignment and involved learning several areas beyond the developer's primary frontend experience, including backend APIs, LLM integration, database integration, cost optimization logic, and deployment.