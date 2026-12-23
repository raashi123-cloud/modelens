# MODELENS Retrospective

## What Went Well

### Clear separation between AI and application logic

One of the strongest architectural decisions was keeping the LLM focused on natural-language workload intake.

The LLM converts a user's description into structured workload information, while cost calculations, model recommendations, optimization estimates, and validation are handled by application logic.

This makes the financial calculations more predictable and easier to review.

### Multi-provider pricing model

MODELENS was designed around multiple AI providers rather than a single provider.

The application includes pricing and model information for:

- OpenAI
- Anthropic
- Google Gemini
- Mistral
- DeepSeek
- Together

This allows the application to compare different model options when estimating workload costs.

### Reliability and safety controls

Several reliability protections were implemented during development:

- Structured workload validation
- API rate limiting
- Request body size limits
- AI daily spend limits
- Server-side API credentials
- Manual fallback when AI intake is unavailable

### End-to-end deployment

The project was deployed as a working frontend and backend application.

The final production flow was manually tested from workload analysis through report generation, saving, email delivery, and public report access.

---

## What Was Challenging

### Backend development

The project required implementing a backend API in addition to the frontend application.

This involved working with:

- Express
- environment variables
- API authentication
- request validation
- rate limiting
- external API integrations
- server-side error handling

This was a significant learning area during the assignment.

### LLM integration

The AI intake flow required structured output rather than free-form text.

The response needed to be validated before the application could use it for cost calculations.

Handling invalid responses and providing a manual fallback were important parts of the implementation.

### Deployment

Deploying a frontend and backend separately introduced additional configuration requirements.

The project uses:

- Netlify for the frontend
- Render for the backend
- Supabase for report persistence
- Resend for transactional email

Environment variables and production API URLs had to be configured separately from the local development environment.

---

## What Could Be Improved

### More automated testing

The project contains tests for core utility and validation logic, but broader integration and end-to-end test coverage would improve confidence in future changes.

### More production observability

A future version could include structured logging, error monitoring, and usage analytics to make production issues easier to identify.

### More comprehensive customer validation

The current project was developed as an internship assignment and was not based on a large set of real customer interviews.

Real customer conversations would help validate:

- which AI cost problems are most painful
- which optimization recommendations users trust
- which reporting features are most useful
- what teams would actually pay for

### More complete product analytics

Future versions could track product metrics such as workload analyses, report saves, optimization adoption, and conversion from analysis to lead.

---

## Key Learnings

The project provided practical experience across the full application lifecycle:

1. Designing a React frontend.
2. Building a Node.js and Express backend.
3. Integrating an LLM API.
4. Validating structured AI output.
5. Implementing deterministic cost calculations.
6. Working with a hosted database.
7. Integrating transactional email.
8. Managing production environment variables.
9. Deploying frontend and backend services separately.
10. Testing the complete production flow.

The biggest takeaway was understanding how an AI-powered product can combine an LLM with deterministic application logic rather than relying