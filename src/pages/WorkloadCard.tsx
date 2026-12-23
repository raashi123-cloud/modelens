import "./WorkloadCard.css";
import type { Workload } from "../types/workload";
import {
  PROVIDERS,
  getModelsByProvider,
} from "../data/pricing";

type WorkloadCardProps = {
  number: number;
  workload: Workload;
  onRemove: () => void;
  onChange: (
    field: keyof Workload,
    value: string
  ) => void;
};

function WorkloadCard({
  number,
  workload,
  onRemove,
  onChange,
}: WorkloadCardProps) {
  const models = getModelsByProvider(
    workload.provider
  );

  const isInferred = (field: string) =>
    workload.inferredFields?.includes(field);

  const renderInferredBadge = (field: string) =>
    isInferred(field) ? (
      <span className="inferred-badge">
        INFERRED
      </span>
    ) : null;

  return (
    <article className="workload-card">
      {/* HEADER */}
      <div className="workload-card-header">
        <div>
          <span className="workload-number">
            WORKLOAD{" "}
            {String(number).padStart(2, "0")}
          </span>

          <h3>
            {workload.taskType
              ? workload.taskType
              : "New workload"}
          </h3>
        </div>

        <button
          className="remove-workload"
          onClick={onRemove}
          type="button"
        >
          Remove
        </button>
      </div>

      {/* BASIC DETAILS */}
      <div className="workload-grid">
        {/* TASK TYPE */}
        <div className="field-group">
          <label>
            Task type
            {renderInferredBadge("taskType")}
          </label>

          <select
            value={workload.taskType}
            onChange={(event) =>
              onChange(
                "taskType",
                event.target.value
              )
            }
          >
            <option value="">
              Select task type
            </option>

            <option value="chat">
              Chat
            </option>

            <option value="classification">
              Classification / extraction
            </option>

            <option value="summarisation">
              Summarisation
            </option>

            <option value="code">
              Code generation
            </option>

            <option value="rag">
              RAG / Q&A
            </option>

            <option value="agentic">
              Agentic / multi-step
            </option>
          </select>
        </div>

        {/* PROVIDER */}
        <div className="field-group">
          <label>
            Provider
            {renderInferredBadge("provider")}
          </label>

          <select
            value={workload.provider}
            onChange={(event) => {
              onChange(
                "provider",
                event.target.value
              );

              onChange("model", "");
            }}
          >
            <option value="">
              Select provider
            </option>

            {PROVIDERS.map((provider) => (
              <option
                key={provider.id}
                value={provider.id}
              >
                {provider.name}
              </option>
            ))}
          </select>
        </div>

        {/* MODEL */}
        <div className="field-group">
          <label>
            Model
            {renderInferredBadge("model")}
          </label>

          <select
            value={workload.model}
            onChange={(event) =>
              onChange(
                "model",
                event.target.value
              )
            }
            disabled={!workload.provider}
          >
            <option value="">
              {workload.provider
                ? "Select model"
                : "Select provider first"}
            </option>

            {models.map((model) => (
              <option
                key={model.id}
                value={model.id}
              >
                {model.name}
              </option>
            ))}
          </select>
        </div>

        {/* REQUESTS */}
        <div className="field-group">
          <label>
            Requests / month
            {renderInferredBadge(
              "requestsPerMonth"
            )}
          </label>

          <input
            type="number"
            min="0"
            value={
              workload.requestsPerMonth || ""
            }
            onChange={(event) =>
              onChange(
                "requestsPerMonth",
                event.target.value
              )
            }
            placeholder="200000"
          />
        </div>

        {/* INPUT TOKENS */}
        <div className="field-group">
          <label>
            Avg input tokens / request
            {renderInferredBadge(
              "inputTokens"
            )}
          </label>

          <input
            type="number"
            min="0"
            value={
              workload.inputTokens || ""
            }
            onChange={(event) =>
              onChange(
                "inputTokens",
                event.target.value
              )
            }
            placeholder="1500"
          />
        </div>

        {/* OUTPUT TOKENS */}
        <div className="field-group">
          <label>
            Avg output tokens / request
            {renderInferredBadge(
              "outputTokens"
            )}
          </label>

          <input
            type="number"
            min="0"
            value={
              workload.outputTokens || ""
            }
            onChange={(event) =>
              onChange(
                "outputTokens",
                event.target.value
              )
            }
            placeholder="500"
          />
        </div>
      </div>

      {/* QUALITY */}
      <div className="workload-section">
        <div className="section-label">
          <label>
            Quality requirement
            {renderInferredBadge(
              "qualityRequirement"
            )}
          </label>
        </div>

        <div className="quality-options">
          <label
            className={`quality-option ${
              workload.qualityRequirement ===
              "frontier"
                ? "selected"
                : ""
            }`}
          >
            <input
              type="radio"
              name={`quality-${workload.id}`}
              value="frontier"
              checked={
                workload.qualityRequirement ===
                "frontier"
              }
              onChange={(event) =>
                onChange(
                  "qualityRequirement",
                  event.target.value
                )
              }
            />

            <div>
              <strong>
                Must stay frontier
              </strong>

              <span>
                Highest quality is required.
              </span>
            </div>
          </label>

          <label
            className={`quality-option ${
              workload.qualityRequirement ===
              "good-enough"
                ? "selected"
                : ""
            }`}
          >
            <input
              type="radio"
              name={`quality-${workload.id}`}
              value="good-enough"
              checked={
                workload.qualityRequirement ===
                "good-enough"
              }
              onChange={(event) =>
                onChange(
                  "qualityRequirement",
                  event.target.value
                )
              }
            />

            <div>
              <strong>
                Good enough
              </strong>

              <span>
                Lower-cost models are acceptable
                when quality remains suitable.
              </span>
            </div>
          </label>

          <label
            className={`quality-option ${
              workload.qualityRequirement ===
              "cheapest"
                ? "selected"
                : ""
            }`}
          >
            <input
              type="radio"
              name={`quality-${workload.id}`}
              value="cheapest"
              checked={
                workload.qualityRequirement ===
                "cheapest"
              }
              onChange={(event) =>
                onChange(
                  "qualityRequirement",
                  event.target.value
                )
              }
            />

            <div>
              <strong>
                Cheapest that works
              </strong>

              <span>
                Cost is the main priority.
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* OPTIMIZATION LEVERS */}
      <div className="workload-section">
        <div className="section-label">
          <span>
            COST OPTIMIZATION LEVERS
          </span>
        </div>

        <div className="workload-grid">
          {/* CACHE */}
          <div className="field-group">
            <label>
              Repeated prefix share (%)
              {renderInferredBadge(
                "repeatedPrefixShare"
              )}
            </label>

            <input
              type="number"
              min="0"
              max="100"
              value={
                workload.repeatedPrefixShare ||
                ""
              }
              onChange={(event) =>
                onChange(
                  "repeatedPrefixShare",
                  event.target.value
                )
              }
              placeholder="30"
            />

            <small>
              Approximate percentage of input
              that can be reused through caching.
            </small>
          </div>

          {/* BATCH */}
          <div className="field-group">
            <label>
              Batch-wait share (%)
              {renderInferredBadge(
                "batchWaitShare"
              )}
            </label>

            <input
              type="number"
              min="0"
              max="100"
              value={
                workload.batchWaitShare || ""
              }
              onChange={(event) =>
                onChange(
                  "batchWaitShare",
                  event.target.value
                )
              }
              placeholder="20"
            />

            <small>
              Percentage of requests that can
              wait for batch processing.
            </small>
          </div>
        </div>
      </div>
    </article>
  );
}

export default WorkloadCard;