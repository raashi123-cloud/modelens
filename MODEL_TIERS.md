MODELENS Model Tiers
Purpose
MODELENS groups available language models into three quality tiers so that recommendations can be made deterministically.

The LLM intake assistant does not choose these tiers.

The application uses the model tier together with the user's quality requirement to determine which models are eligible for optimization.
Quality Tiers
Frontier
Frontier models are the highest-capability models available from a provider.

They are intended for workloads where the user requires the strongest available reasoning, generation quality, or task performance.

Examples of workloads that may require frontier models include:
- Complex reasoning
- High-quality agentic workflows
- Advanced code generation
- Tasks where output quality is critical
A workload marked as frontier should not automatically be downgraded to a lower-quality tier.
Mid-Tier
Mid-tier models provide a balance between quality, capability, latency, and cost.

They are suitable for workloads where the user wants good quality without requiring the provider's most capable model.

Examples include:
- Customer support
- General chat
- Summarisation
- Classification
- Retrieval-augmented question answering
- Routine code assistance
Smallest
Smallest models are the lowest-cost models available within a provider's supported model set.

They are intended for simpler workloads where maximum model capability is not required.

Examples include:
- Simple classification
- Extraction
- Basic summarisation
- High-volume straightforward requests
- Other tasks where the cheapest model that works is acceptable
Quality Requirement Mapping
MODELENS maps the user's quality requirement to an eligible model tier.
Quality Requirement	Eligible Models
frontier	Frontier only
good-enough	Frontier, Mid-Tier, Smallest
cheapest	Smallest first, subject to availability
For good-enough workloads, MODELENS can recommend a lower-cost model when it is expected to satisfy the requested workload without unnecessarily using a frontier model.

For frontier workloads, MODELENS does not recommend a lower-quality tier simply because it is cheaper.
Provider Coverage
MODELENS supports at least six providers:
- OpenAI
- Anthropic
- Google Gemini
- Mistral
- DeepSeek
- Together
Together is used as the hosted open-weight provider.

Each supported provider should have representative models covering the available quality tiers where suitable models exist.
Recommendation Principle
The recommendation engine follows this general order:
1. Identify the user's current model.
2. Determine the user's quality requirement.
3. Identify models that satisfy that quality requirement.
4. Compare eligible model prices.
5. Select the lowest-cost suitable option.
6. Apply additional pricing levers such as caching or batch processing when applicable.
7. Calculate the resulting savings deterministically.
The LLM is not responsible for this process.
No Double Counting
MODELENS must avoid applying the same optimization benefit more than once.

For example, if a model recommendation already changes the underlying model price, the cost engine must calculate the optimized cost from the new model price before applying eligible caching or batch adjustments.

Each optimization is applied to the appropriate portion of the workload.

The final savings figure is calculated from the resulting optimized cost rather than by simply adding independent savings percentages together.
Transparency
Every recommendation shown to the user should explain why it was selected.

Examples:
- Lower-cost model with the required quality tier.
- Repeated input prefix makes prompt caching applicable.
- Requests can wait for batch processing.
- Committed capacity may reduce eligible spend.
MODELENS should prefer transparent, deterministic recommendations over unexplained AI-generated optimization decisions.
Updating Model Tiers
Model tiers may change as providers release new models.

The model tier assigned to a model should therefore be maintained in the application's pricing/model configuration rather than generated dynamically by the LLM.

When pricing or model capabilities change, the configuration and supporting documentation should be updated accordingly.