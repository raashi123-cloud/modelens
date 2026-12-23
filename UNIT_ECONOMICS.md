# MODELENS Unit Economics

## Purpose

This document describes the basic economic assumptions behind MODELENS.

The numbers below are **planning assumptions**, not measured production economics.

---

## Cost Drivers

The main infrastructure and operating costs for MODELENS would come from:

- LLM API usage
- Backend hosting
- Database storage
- Transactional email
- Frontend hosting
- Monitoring and analytics

The largest variable cost is expected to be LLM usage because AI intake requires an external model API.

---

## AI Intake Cost

MODELENS uses an LLM for natural-language workload intake.

The application is designed so that the LLM is **not responsible for cost calculations or optimization decisions**.

This limits unnecessary model usage and keeps the deterministic calculation layer independent from the AI provider.

A configurable daily AI spending cap is also implemented on the backend.

---

## Infrastructure

The current deployment uses free-tier infrastructure where available:

| Component | Service |
|---|---|
| Frontend | Netlify |
| Backend | Render |
| Database | Supabase |
| Email | Resend |
| Source control | GitHub |

The current assignment deployment therefore does not represent a production commercial cost structure.

---

## Potential Revenue Model

A future commercial version could use a SaaS model.

### Example tiers

**Free**

- Limited workload analyses
- Basic cost estimates
- Basic optimization recommendations

**Pro**

- More workload analyses
- Saved workload history
- Advanced optimization analysis
- Cost tracking
- Team features

**Business**

- Higher usage limits
- Team dashboards
- Budget monitoring
- Advanced reporting
- Priority support

These tiers are proposed examples and have not been validated with customers.

---

## Example Economics

A future pricing model could aim to keep variable infrastructure and AI costs significantly below subscription revenue.

For example, if a hypothetical customer paid **$49/month**, the product would need to control:

- AI intake costs
- Hosting costs
- Database costs
- Email costs
- Monitoring costs

The exact gross margin would depend on actual customer usage and provider pricing.

No specific margin is claimed because MODELENS does not currently have production customer usage data.

---

## Cost Optimization Philosophy

MODELENS itself follows the same principle that it recommends to customers:

> Use expensive AI capabilities only where they provide meaningful value.

The application therefore separates:

**AI-powered workload understanding**

from

**deterministic cost and optimization calculations**

This helps avoid using an LLM for calculations that can be performed reliably with application code.

---

## Future Unit Economics Metrics

Once real customers use the product, the following metrics should be measured:

- Average AI cost per analysis
- Average infrastructure cost per customer
- Monthly recurring revenue per customer
- Gross margin
- Customer acquisition cost
- Lifetime value
- Free-to-paid conversion
- Average workload volume per customer
- Cost savings identified per customer

These metrics would allow the proposed pricing model to be replaced with data-driven unit economics.

---

## Current Limitation

MODELENS is currently an internship assignment and not a mature commercial SaaS product.

Therefore, this document intentionally distinguishes between:

- **implemented infrastructure**
- **planning assumptions**
- **future commercial economics**

No fabricated customer revenue, acquisition cost, or profit figures are presented.