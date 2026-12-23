# MODELENS Tests

## Test Strategy

MODELENS uses a combination of automated tests for core logic and manual testing of the deployed application.

The main goal is to verify that cost calculations, workload validation, AI intake, reporting, and production integrations behave as expected.

---

## Automated Tests

### Cost Engine

**Test file:**

`src/utils/costEngine.test.ts`

The cost engine tests cover core cost calculation and optimization logic.

Areas covered include:

- Base workload cost calculation
- Model pricing calculations
- Routing estimates
- Caching estimates
- Batch processing estimates
- Meterline discount calculations
- Optimization savings calculations
- Prevention of double-counting optimization savings

### Workload Validation

**Test file:**

`src/utils/workloadValidation.test.ts`

The workload validation tests verify that structured workload data contains valid values before it is processed by the application.

Validation includes:

- Supported providers
- Supported task types
- Supported quality levels
- Required workload fields
- Invalid structured responses

---

## Manual Testing

The production application was manually tested after deployment.

### AI Workload Intake

**Result:** Passed

Verified that a natural-language workload description can be submitted and converted into structured workload information.

### Results Generation

**Result:** Passed

Verified that the submitted workload produces a results page containing estimated costs and optimization information.

### Save Report

**Result:** Passed

Verified that a report can be saved from the production application.

### Email Delivery

**Result:** Passed

Verified that the saved report email is delivered successfully through the transactional email integration.

### Public Report

**Result:** Passed

Verified that a saved report can be opened through its public report route.

### Production API Health

**Result:** Passed

Verified that the deployed backend health endpoint responds successfully.

---

## Reliability Checks

The application also includes implementation-level protections for common failure cases:

- Invalid workload data is rejected by validation logic.
- AI-generated workload output is validated before use.
- API requests are rate limited.
- Request body size is limited.
- AI usage has a configurable daily spending cap.
- API credentials remain server-side.
- Manual workload entry provides a fallback when AI intake is unavailable.

---

## Test Limitations

The current test suite is focused on core application logic rather than complete browser automation.

Future improvements could include:

- Full end-to-end browser tests
- Automated API integration tests
- Production monitoring
- Regression tests for every major UI flow
- CI-based test execution on every pull request

The production deployment was manually tested end-to-end within the available assignment timeframe.