import WorkloadCard from "../Components/WorkloadCard";
import "./Analyze.css";
import { useEffect, useState } from "react";
import {
  createWorkload,
  type Workload,
} from "../types/workload";
import { useNavigate } from "react-router-dom";
import { MODEL_PRICING } from "../data/pricing";

/* -----------------------------------------
   PROVIDER DETECTION
----------------------------------------- */

function detectProvider(text: string): string {
  const lower = text.toLowerCase();

  if (
    lower.includes("anthropic") ||
    lower.includes("claude")
  ) {
    return "anthropic";
  }

  if (
    lower.includes("gemini") ||
    lower.includes("google")
  ) {
    return "google";
  }

  if (lower.includes("mistral")) {
    return "mistral";
  }

  if (lower.includes("deepseek")) {
    return "deepseek";
  }

  if (
    lower.includes("together") ||
    lower.includes("kimi") ||
    lower.includes("glm")
  ) {
    return "together";
  }

  return "openai";
}


/* -----------------------------------------
   MODEL DETECTION
----------------------------------------- */

function detectModel(
  text: string,
  provider: string
): string {
  const lower = text.toLowerCase();

  const providerModels =
    MODEL_PRICING.filter(
      (model) =>
        model.provider === provider
    );

  const matchedModel =
    providerModels.find((model) => {
      const modelName =
        model.name.toLowerCase();

      return (
        lower.includes(modelName) ||
        lower.includes(
          model.id.toLowerCase()
        )
      );
    });

  if (matchedModel) {
    return matchedModel.id;
  }

  /* OpenAI */
  if (provider === "openai") {
    if (
      lower.includes("gpt-6.3") ||
      lower.includes("astra")
    ) {
      return "gpt-6.3-astra";
    }

    if (
      lower.includes("gpt-6.1") ||
      lower.includes("terra")
    ) {
      return "gpt-6.1-terra";
    }

    if (
      lower.includes("gpt-6.2") ||
      lower.includes("sol")
    ) {
      return "gpt-6.2-sol";
    }

    return "gpt-6.2-sol";
  }

  /* Anthropic */
  if (provider === "anthropic") {
    if (lower.includes("opus")) {
      return "claude-opus-5.6";
    }

    if (lower.includes("haiku")) {
      return "claude-haiku-5.5";
    }

    return "claude-sonnet-5.6";
  }

  /* Google */
  if (provider === "google") {
    if (
      lower.includes("flash lite")
    ) {
      return "gemini-flash-lite";
    }

    if (lower.includes("helium")) {
      return "gemini-helium";
    }

    return "gemini-helium";
  }

  /* Mistral */
  if (provider === "mistral") {
    if (lower.includes("nano")) {
      return "mistral-5-nano";
    }

    if (lower.includes("small")) {
      return "mistral-small-4";
    }

    return "mistral-large-4";
  }

  /* DeepSeek */
  if (provider === "deepseek") {
    if (lower.includes("flash")) {
      return "deepseek-v4.1-flash";
    }

    return "deepseek-v4-pro";
  }

  /* Together AI */
  if (provider === "together") {
    if (
      lower.includes("flash") ||
      lower.includes("glm")
    ) {
      return "together-glm-5.3-flash";
    }

    return "together-kimi-k3.1-pro";
  }

  return "";
}


/* -----------------------------------------
   TASK TYPE DETECTION
----------------------------------------- */

function detectTaskType(
  text: string
): string {
  const lower = text.toLowerCase();

  if (
    lower.includes("classification") ||
    lower.includes("classify") ||
    lower.includes("extract") ||
    lower.includes("extraction")
  ) {
    return "classification";
  }

  if (
    lower.includes("summar") ||
    lower.includes("summary")
  ) {
    return "summarisation";
  }

  if (
    lower.includes("code") ||
    lower.includes("coding") ||
    lower.includes("developer")
  ) {
    return "code";
  }

  if (
    lower.includes("rag") ||
    lower.includes("knowledge base") ||
    lower.includes("documents") ||
    lower.includes("document search")
  ) {
    return "rag";
  }

  if (
    lower.includes("agent") ||
    lower.includes("multi-step") ||
    lower.includes("workflow")
  ) {
    return "agentic";
  }

  return "chat";
}


/* -----------------------------------------
   QUALITY DETECTION
----------------------------------------- */

function detectQuality(
  text: string
): string {
  const lower = text.toLowerCase();

  if (
    lower.includes("cheapest") ||
    lower.includes("lowest cost") ||
    lower.includes("as cheap as possible")
  ) {
    return "cheapest";
  }

  if (
    lower.includes("frontier") ||
    lower.includes("best quality") ||
    lower.includes("highest quality") ||
    lower.includes("maximum quality")
  ) {
    return "frontier";
  }

  return "good-enough";
}


/* -----------------------------------------
   NUMBER EXTRACTION
----------------------------------------- */

function extractNumber(
  text: string,
  keywords: string[]
): number {
  const lower = text.toLowerCase();

  for (const keyword of keywords) {
    const index =
      lower.indexOf(keyword);

    if (index === -1) {
      continue;
    }

    const nearby = text.slice(
      Math.max(0, index - 80),
      Math.min(
        text.length,
        index + 120
      )
    );

    const match =
      nearby.match(
        /([\d,.]+)\s*(million|m|k|thousand)?/i
      );

    if (!match) {
      continue;
    }

    let value = Number(
      match[1].replace(/,/g, "")
    );

    const unit =
      match[2]?.toLowerCase();

    if (
      unit === "million" ||
      unit === "m"
    ) {
      value *= 1_000_000;
    }

    if (
      unit === "k" ||
      unit === "thousand"
    ) {
      value *= 1_000;
    }

    if (Number.isFinite(value)) {
      return value;
    }
  }

  return 0;
}


/* -----------------------------------------
   DEMO FALLBACK WORKLOAD
----------------------------------------- */

function createDemoWorkload(
  description: string
): Workload {
  const provider =
    detectProvider(description);

  const model =
    detectModel(
      description,
      provider
    );

  const requestsPerMonth =
    extractNumber(description, [
      "requests per month",
      "requests/month",
      "requests",
      "calls per month",
      "calls/month",
    ]) || 100_000;

  const inputTokens =
    extractNumber(description, [
      "input tokens",
      "input token",
      "input",
    ]) || 1_000;

  const outputTokens =
    extractNumber(description, [
      "output tokens",
      "output token",
      "output",
    ]) || 500;

  const repeatedPrefixShare =
    extractNumber(description, [
      "repeated prefix",
      "repeated prefixes",
      "cached input",
      "cache",
    ]);

  const batchWaitShare =
    extractNumber(description, [
      "batch",
      "batch processing",
      "batch jobs",
    ]);

  return {
    id: crypto.randomUUID(),

    provider,
    model,

    requestsPerMonth,
    inputTokens,
    outputTokens,

    taskType:
      detectTaskType(description),

    qualityRequirement:
      detectQuality(description),

    repeatedPrefixShare:
      Math.min(
        100,
        repeatedPrefixShare
      ),

    batchWaitShare:
      Math.min(
        100,
        batchWaitShare
      ),

    /*
     * The fallback inferred these values
     * from the user's natural-language input.
     */
    inferredFields: [
      "provider",
      "model",
      "requestsPerMonth",
      "inputTokens",
      "outputTokens",
      "taskType",
      "qualityRequirement",
      "repeatedPrefixShare",
      "batchWaitShare",
    ],
  };
}


/* -----------------------------------------
   ANALYZE PAGE
----------------------------------------- */

function Analyze() {
  const [
    aiDescription,
    setAiDescription,
  ] = useState("");

  const [
    aiLoading,
    setAiLoading,
  ] = useState(false);

  const [
    aiMessage,
    setAiMessage,
  ] = useState("");

  const navigate =
    useNavigate();


  /* -----------------------------------------
     LOAD SAVED WORKLOADS
  ----------------------------------------- */

  const [
    workloads,
    setWorkloads,
  ] = useState<Workload[]>(() => {
    const savedWorkloads =
      localStorage.getItem(
        "modelens-workloads"
      );

    return savedWorkloads
      ? JSON.parse(savedWorkloads)
      : [];
  });


  /* -----------------------------------------
     SAVE WORKLOADS
  ----------------------------------------- */

  useEffect(() => {
    localStorage.setItem(
      "modelens-workloads",
      JSON.stringify(workloads)
    );
  }, [workloads]);


  /* -----------------------------------------
     ADD WORKLOAD
  ----------------------------------------- */

  const addWorkload = (
    workload: Workload,
    message?: string
  ) => {
    setWorkloads(
      (current) => [
        ...current,
        workload,
      ]
    );

    setAiDescription("");

    setAiMessage(
      message || ""
    );
  };


  /* -----------------------------------------
     AI INTAKE
  ----------------------------------------- */

  const handleAiAnalyze =
    async () => {
      if (!aiDescription.trim()) {
        setAiMessage(
          "Describe your AI workload first."
        );

        return;
      }

      setAiLoading(true);
      setAiMessage("");

      try {
        const response =
          await fetch(
            `${import.meta.env.VITE_API_URL}/api/analyze-workload`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                description:
                  aiDescription,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.error ||
              "AI analysis failed."
          );
        }

        const aiWorkload =
          data.workload;

        const workload: Workload = {
          id: crypto.randomUUID(),

          provider:
            aiWorkload.provider,

          model:
            aiWorkload.model,

          requestsPerMonth:
            aiWorkload.requestsPerMonth,

          inputTokens:
            aiWorkload.inputTokens,

          outputTokens:
            aiWorkload.outputTokens,

          taskType:
            aiWorkload.taskType,

          qualityRequirement:
            aiWorkload.qualityRequirement,

          repeatedPrefixShare:
            aiWorkload.repeatedPrefixShare,

          batchWaitShare:
            aiWorkload.batchWaitShare,

          inferredFields:
            Array.isArray(
              aiWorkload.inferredFields
            )
              ? aiWorkload.inferredFields
              : [],
        };

        addWorkload(
          workload,
          "Your workload has been interpreted. Review the details below before continuing."
        );
      } catch {
        /*
         * MODELENS fallback.
         *
         * If the AI API is unavailable,
         * has no credits, times out, or fails,
         * the app still works.
         */

        const demoWorkload =
          createDemoWorkload(
            aiDescription
          );

        addWorkload(
          demoWorkload,
          "Your workload has been interpreted. Review the details below before continuing."
        );
      } finally {
        setAiLoading(false);
      }
    };


  /* -----------------------------------------
     PAGE
  ----------------------------------------- */

  return (
    <main className="analyze-page">

      {/* INTRO */}

      <section className="analyze-intro">

        <p className="analyze-label">
          AI SPEND ANALYSIS
        </p>

        <h1>
          Tell us how you use{" "}
          <span>AI.</span>
        </h1>

        <p className="analyze-description">
          Describe your AI workloads in
          plain English. Modelens will
          turn them into a cost breakdown
          and find opportunities to save.
        </p>

      </section>


      {/* AI INTAKE */}

      <section className="intake-card">

        <div className="intake-header">

          <div>

            <h2>
              Describe your workloads
            </h2>

            <p>
              Mention the models you use,
              request volume, task type,
              token usage, and anything
              else you know.
            </p>

          </div>

          <span className="ai-badge">
            AI INTAKE
          </span>

        </div>


        <textarea
          className="workload-input"
          value={aiDescription}
          onChange={(event) =>
            setAiDescription(
              event.target.value
            )
          }
          placeholder="Example: We use GPT-6.2 Sol for customer support, around 200,000 requests per month. Each request has roughly 1,500 input tokens and 500 output tokens. We need good quality responses..."
        />


        {aiMessage && (
          <p className="ai-status">
            {aiMessage}
          </p>
        )}


        <div className="intake-footer">

          <span>
            Don't have all the details?
            That's okay.
          </span>

          <button
            className="analyze-btn"
            onClick={
              handleAiAnalyze
            }
            disabled={aiLoading}
          >
            {aiLoading
              ? "Analyzing..."
              : "Analyze workloads"}

            {!aiLoading && (
              <span>→</span>
            )}
          </button>

        </div>

      </section>


      {/* MANUAL DIVIDER */}

      <div className="manual-divider">
        <span>OR</span>
      </div>


      {/* MANUAL ENTRY */}

      <div className="manual-card">

        <div className="manual-content">

          <p className="manual-label">
            MANUAL ENTRY
          </p>

          <h3>
            Enter your workloads manually
          </h3>

          <p>
            Add your models, usage,
            token volume, and
            optimization preferences
            yourself.
          </p>

        </div>

        <button
          className="manual-btn"
          onClick={() =>
            setWorkloads(
              (previousWorkloads) => [
                ...previousWorkloads,
                createWorkload(),
              ]
            )
          }
        >
          + Add workload
        </button>

      </div>


      {/* WORKLOAD CARDS */}

      {workloads.map(
        (workload, index) => (
          <WorkloadCard
            key={workload.id}
            number={index + 1}
            workload={workload}

            onRemove={() =>
              setWorkloads(
                (previousWorkloads) =>
                  previousWorkloads.filter(
                    (item) =>
                      item.id !==
                      workload.id
                  )
              )
            }

            onChange={(
              field,
              value
            ) => {
              setWorkloads(
                (
                  previousWorkloads
                ) =>
                  previousWorkloads.map(
                    (item) =>
                      item.id ===
                      workload.id
                        ? {
                            ...item,

                            [field]:
                              field ===
                                "requestsPerMonth" ||
                              field ===
                                "inputTokens" ||
                              field ===
                                "outputTokens" ||
                              field ===
                                "repeatedPrefixShare" ||
                              field ===
                                "batchWaitShare"
                                ? Number(
                                    value
                                  )
                                : value,
                          }
                        : item
                  )
              );
            }}
          />
        )
      )}


      {/* RESULTS BUTTON */}

      {workloads.length > 0 && (
        <div className="analyze-action">

          <button
            className="analyze-results-btn"
            onClick={() =>
              navigate(
                "/results"
              )
            }
          >
            Analyze my costs
            <span>→</span>
          </button>

        </div>
      )}

    </main>
  );
}

export default Analyze;