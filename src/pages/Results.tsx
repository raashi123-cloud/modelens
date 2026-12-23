import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "./Results.css";

import type { Workload } from "../types/workload";

import {
  MODEL_PRICING,
  getModelById,
  type ModelPricing,
} from "../data/pricing";

import {
  calculateOptimization,
  calculateTotalSavings,
} from "../utils/costEngine";


/* -----------------------------------------
   HELPERS
----------------------------------------- */

function getActualCost(
  workload: Workload,
  model: ModelPricing
) {
  const totalInputTokens =
    workload.requestsPerMonth *
    workload.inputTokens;

  const totalOutputTokens =
    workload.requestsPerMonth *
    workload.outputTokens;

  const inputCost =
    (totalInputTokens / 1_000_000) *
    model.inputPerMillion;

  const outputCost =
    (totalOutputTokens / 1_000_000) *
    model.outputPerMillion;

  return inputCost + outputCost;
}


/* -----------------------------------------
   QUALITY TIERS
-----------------------------------------

   frontier:
   Only frontier models are allowed.

   good-enough:
   Frontier, mid-tier and small models can
   be considered because the user does not
   require absolute frontier quality.

   cheapest:
   All quality tiers can be considered.

   The recommendation engine then chooses
   the cheapest eligible model.
----------------------------------------- */

function getAllowedTiers(
  qualityRequirement: string
): string[] {
  if (qualityRequirement === "frontier") {
    return ["frontier"];
  }

  if (qualityRequirement === "good-enough") {
    return [
      "frontier",
      "mid",
      "small",
    ];
  }

  return [
    "frontier",
    "mid",
    "small",
  ];
}


/* -----------------------------------------
   RECOMMENDATION
-----------------------------------------

   Deterministic recommendation rules:

   1. Respect the user's quality requirement.
   2. Consider all eligible models.
   3. Exclude the current model.
   4. Calculate the monthly cost for each.
   5. Keep only models cheaper than the
      current model.
   6. Select the cheapest eligible option.
   7. If nothing is cheaper, keep the
      current model.

   Task type is NOT used to secretly force
   a more expensive model.

   This keeps recommendations transparent
   and aligned with the assignment requirement
   to downgrade to the cheapest suitable model.
----------------------------------------- */

function getRecommendation(
  workload: Workload,
  currentModel: ModelPricing
) {
  const allowedTiers =
    getAllowedTiers(
      workload.qualityRequirement
    );

  const currentCost =
    getActualCost(
      workload,
      currentModel
    );

  const candidates =
    MODEL_PRICING
      .filter(
        (model) =>
          allowedTiers.includes(
            model.tier
          ) &&
          model.id !==
            currentModel.id
      )
      .map((model) => ({
        model,
        cost: getActualCost(
          workload,
          model
        ),
      }))
      .filter(
        ({ cost }) =>
          cost < currentCost
      )
      .sort(
        (a, b) =>
          a.cost - b.cost
      );

  if (candidates.length === 0) {
    return currentModel;
  }

  return candidates[0].model;
}


/* -----------------------------------------
   RECOMMENDATION REASON
----------------------------------------- */

function getRecommendationReason(
  workload: Workload,
  currentModel: ModelPricing,
  recommendedModel: ModelPricing
) {
  if (
    recommendedModel.id ===
    currentModel.id
  ) {
    return "Your current model is already a strong fit for this workload and quality requirement.";
  }

  if (
    workload.qualityRequirement ===
    "cheapest"
  ) {
    return "A lower-cost model is available within your selected quality range.";
  }

  if (
    workload.taskType ===
    "classification"
  ) {
    return "A lower-cost model can handle this classification workload while meeting your selected quality requirement.";
  }

  if (
    workload.taskType ===
    "summarisation"
  ) {
    return "A lower-cost model can handle this summarisation workload while reducing token spend.";
  }

  if (
    workload.taskType ===
    "rag"
  ) {
    return "A lower-cost model can handle retrieval and Q&A workloads within your selected quality range.";
  }

  if (
    workload.taskType ===
    "agentic"
  ) {
    return "A lower-cost eligible model was selected while respecting your required quality level for this workload.";
  }

  if (
    workload.taskType ===
    "code"
  ) {
    return "A lower-cost eligible model was selected while respecting your required quality level for code generation.";
  }

  return "A lower-cost model fits your selected quality requirement and workload type.";
}


/* -----------------------------------------
   TOP 3 MODEL OPTIONS
----------------------------------------- */

function getTopModels(
  workload: Workload,
  currentModel: ModelPricing
) {
  const allowedTiers =
    getAllowedTiers(
      workload.qualityRequirement
    );

  return MODEL_PRICING
    .filter(
      (model) =>
        allowedTiers.includes(
          model.tier
        )
    )
    .map((model) => ({
      model,
      cost: getActualCost(
        workload,
        model
      ),
    }))
    .sort(
      (a, b) =>
        a.cost - b.cost
    )
    .slice(0, 3)
    .map(({ model, cost }) => ({
      model,
      cost,
      isCurrent:
        model.id === currentModel.id,
    }));
}


/* -----------------------------------------
   PAGE
----------------------------------------- */

function Results() {
  const navigate = useNavigate();


  /* -----------------------------------------
     LEAD FORM STATE
  ----------------------------------------- */

  const [
    showLeadForm,
    setShowLeadForm,
  ] = useState(false);

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    company,
    setCompany,
  ] = useState("");

  const [
    role,
    setRole,
  ] = useState("");

  const [
    spendBand,
    setSpendBand,
  ] = useState("");

  const [
    leadError,
    setLeadError,
  ] = useState("");

  const [
    isSavingReport,
    setIsSavingReport,
  ] = useState(false);

  const [
    leadSuccess,
    setLeadSuccess,
  ] = useState(false);


  /* -----------------------------------------
     PUBLIC REPORT STATE
  ----------------------------------------- */

  const [
    reportId,
    setReportId,
  ] = useState("");

  const [
    copiedLink,
    setCopiedLink,
  ] = useState(false);


  /* -----------------------------------------
     LOAD WORKLOADS
  ----------------------------------------- */

  const workloads =
    useMemo<Workload[]>(() => {
      try {
        const saved =
          localStorage.getItem(
            "modelens-workloads"
          );

        if (!saved) {
          return [];
        }

        return JSON.parse(saved);
      } catch {
        return [];
      }
    }, []);


  /* -----------------------------------------
     CALCULATE RESULTS
  ----------------------------------------- */

  const results = useMemo(() => {
    return workloads
      .map((workload) => {
        const currentModel =
          getModelById(
            workload.model
          );

        if (!currentModel) {
          return null;
        }

        const recommendedModel =
          getRecommendation(
            workload,
            currentModel
          );

        const optimization =
          calculateOptimization(
            workload,
            currentModel,
            recommendedModel
          );

        return {
          workload,
          currentModel,
          recommendedModel,
          optimization,
        };
      })
      .filter(
        (
          result
        ): result is NonNullable<
          typeof result
        > =>
          result !== null
      );
  }, [workloads]);


  /* -----------------------------------------
     TOTALS
  ----------------------------------------- */

  const totals =
    useMemo(
      () =>
        calculateTotalSavings(
          results.map(
            (result) =>
              result.optimization
          )
        ),
      [results]
    );


  /* -----------------------------------------
     CHART DATA
  ----------------------------------------- */

  const chartData =
    results.map(
      (result, index) => ({
        name:
          `Workload ${String(
            index + 1
          ).padStart(2, "0")}`,

        savings:
          Number(
            result.optimization.savings.toFixed(
              2
            )
          ),
      })
    );


  /* -----------------------------------------
     PUBLIC REPORT LINK
  ----------------------------------------- */

  const publicReportUrl =
    reportId
      ? `${window.location.origin}/report/${reportId}`
      : "";


  /* -----------------------------------------
     COPY SHARE LINK
  ----------------------------------------- */

  const handleCopyShareLink =
    async () => {
      if (!publicReportUrl) {
        return;
      }

      try {
        await navigator.clipboard.writeText(
          publicReportUrl
        );

        setCopiedLink(true);

        setTimeout(() => {
          setCopiedLink(false);
        }, 2000);
      } catch (error) {
        console.error(
          "Copy share link error:",
          error
        );

        setLeadError(
          "Unable to copy the share link. Please copy it manually."
        );
      }
    };


  /* -----------------------------------------
     OPEN PUBLIC REPORT
  ----------------------------------------- */

  const handleOpenPublicReport =
    () => {
      if (!reportId) {
        return;
      }

      setShowLeadForm(false);

      navigate(
        `/report/${reportId}`
      );
    };


  /* -----------------------------------------
     SAVE REPORT HANDLER
  ----------------------------------------- */

  const handleSaveReport = async () => {

    /* -----------------------------------
       EMAIL VALIDATION
    ----------------------------------- */

    if (!email.trim()) {
      setLeadError(
        "Please enter your email address."
      );

      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(
        email.trim()
      )
    ) {
      setLeadError(
        "Please enter a valid email address."
      );

      return;
    }


    /* -----------------------------------
       SPEND VALIDATION
    ----------------------------------- */

    if (!spendBand) {
      setLeadError(
        "Please select your monthly AI spend."
      );

      return;
    }


    setLeadError("");
    setIsSavingReport(true);


    /* -----------------------------------
       CREATE REPORT SNAPSHOT
    ----------------------------------- */

    const report = {
      generatedAt:
        new Date().toISOString(),

      totals: {
        currentMonthlySpend:
          totals.currentMonthlySpend,

        optimizedMonthlySpend:
          totals.optimizedMonthlySpend,

        monthlySavings:
          totals.monthlySavings,

        annualSavings:
          totals.annualSavings,

        savingsPercentage:
          totals.savingsPercentage,
      },

      workloads: results.map(
        (result) => ({
          id:
            result.workload.id,

          provider:
            result.workload.provider,

          model:
            result.workload.model,

          requestsPerMonth:
            result.workload.requestsPerMonth,

          inputTokens:
            result.workload.inputTokens,

          outputTokens:
            result.workload.outputTokens,

          taskType:
            result.workload.taskType,

          qualityRequirement:
            result.workload.qualityRequirement,

          repeatedPrefixShare:
            result.workload.repeatedPrefixShare,

          batchWaitShare:
            result.workload.batchWaitShare,

          currentModel:
            result.currentModel.name,

          recommendedModel:
            result.recommendedModel.name,

          currentCost:
            result.optimization.currentCost,

          optimizedCost:
            result.optimization.optimizedCost,

          savings:
            result.optimization.savings,

          cacheSavings:
            result.optimization.breakdown.cacheSavings,

          batchSavings:
            result.optimization.breakdown.batchSavings,

          capacitySavings:
            result.optimization.breakdown.capacitySavings,
        })
      ),
    };


    /* -----------------------------------
       SEND TO BACKEND
    ----------------------------------- */

    try {
      const response =
        await fetch(
            `${import.meta.env.VITE_API_URL}/api/save-report`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              email:
                email.trim(),

              company:
                company.trim(),

              role:
                role.trim(),

              spendBand,

              report,
            }),
          }
        );


      const data =
        await response.json();


      if (!response.ok) {
        throw new Error(
          data?.error ||
          "Unable to save your report."
        );
      }


      /* -----------------------------------
         STORE PUBLIC REPORT ID
      ----------------------------------- */

      if (!data?.reportId) {
        throw new Error(
          "Report was saved, but no shareable report ID was returned."
        );
      }

      setReportId(
        data.reportId
      );


      /* -----------------------------------
         SUCCESS
      ----------------------------------- */

      setIsSavingReport(false);
      setLeadSuccess(true);
      setLeadError("");

    } catch (error) {

      console.error(
        "Save report error:",
        error
      );

      setIsSavingReport(false);

      setLeadError(
        error instanceof Error
          ? error.message
          : "Unable to save your report. Please try again."
      );
    }
  };


  /* -----------------------------------------
     EMPTY STATE
  ----------------------------------------- */

  if (results.length === 0) {
    return (
      <main className="results-page">

        <section className="results-empty">

          <p className="results-label">
            NO ANALYSIS YET
          </p>

          <h1>
            Let's look at your
            <span> AI spend.</span>
          </h1>

          <p>
            Add at least one workload before
            viewing your optimization report.
          </p>

          <button
            className="results-primary-btn"
            onClick={() =>
              navigate("/analyze")
            }
          >
            Analyze my AI spend
            <span>→</span>
          </button>

        </section>

      </main>
    );
  }


  return (
    <main className="results-page">

      {/* ---------------------------------------
          HEADER
      --------------------------------------- */}

      <section className="results-header">

        <p className="results-label">
          AI SPEND ANALYSIS
        </p>

        <h1>
          Your AI spend,
          <span> optimized.</span>
        </h1>

        <p>
          MODELENS compared your current
          workloads with lower-cost options
          that fit your selected requirements.
        </p>

      </section>


      {/* ---------------------------------------
          SUMMARY CARDS
      --------------------------------------- */}

      <section className="results-summary">

        <div className="summary-card">

          <span>
            CURRENT MONTHLY SPEND
          </span>

          <strong>
            ${totals.currentMonthlySpend.toFixed(2)}
          </strong>

        </div>


        <div className="summary-card">

          <span>
            OPTIMIZED MONTHLY SPEND
          </span>

          <strong>
            ${totals.optimizedMonthlySpend.toFixed(2)}
          </strong>

        </div>


        <div className="summary-card highlight">

          <span>
            POTENTIAL MONTHLY SAVINGS
          </span>

          <strong>
            ${totals.monthlySavings.toFixed(2)}
          </strong>

          <small>
            {totals.savingsPercentage.toFixed(1)}%
            reduction
          </small>

        </div>


        <div className="summary-card">

          <span>
            POTENTIAL ANNUAL SAVINGS
          </span>

          <strong>
            ${totals.annualSavings.toFixed(2)}
          </strong>

        </div>

      </section>


      {/* ---------------------------------------
          SAVINGS MESSAGE
      --------------------------------------- */}

      <section className="savings-banner">

        <div>

          <span>
            OPTIMIZATION OPPORTUNITY
          </span>

          <h2>
            {totals.monthlySavings >= 1000
              ? "Your AI spend has a significant optimization opportunity."
              : totals.monthlySavings < 50
              ? "Your current setup is already relatively efficient."
              : "There are meaningful savings available in your current setup."}
          </h2>

          <p>
            {totals.monthlySavings >= 1000
              ? "Meterline committed capacity could make a meaningful difference at this level of savings."
              : totals.monthlySavings < 50
              ? "The potential savings are modest, so changing models may not be worth the added complexity."
              : "Review the workload recommendations below to see where the savings come from."}
          </p>

        </div>

      </section>


      {/* ---------------------------------------
          CHART
      --------------------------------------- */}

      <section className="chart-card">

        <div className="section-heading">

          <span>
            SAVINGS CONTRIBUTION
          </span>

          <h3>
            Where your potential savings come from
          </h3>

        </div>

        <div
          style={{
            width: "100%",
            height: 280,
          }}
        >

          <ResponsiveContainer>

            <BarChart
              data={chartData}
            >

              <XAxis
                dataKey="name"
                tick={{
                  fill: "#777783",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fill: "#777783",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) =>
                  `$${value}`
                }
              />

              <Tooltip
                contentStyle={{
                  background:
                    "#111118",
                  border:
                    "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "8px",
                  color: "#dedee5",
                }}
                formatter={(value) =>
                  `$${Number(value).toFixed(2)}`
                }
              />

              <Bar
                dataKey="savings"
                fill="#8b6cff"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </section>


      {/* ---------------------------------------
          WORKLOAD BREAKDOWN
      --------------------------------------- */}

      <section className="workload-results">

        <div className="section-heading">

          <span>
            WORKLOAD BREAKDOWN
          </span>

          <h3>
            Recommendation by workload
          </h3>

        </div>


        {results.map(
          (
            result,
            index
          ) => {

            const {
              workload,
              currentModel,
              recommendedModel,
              optimization,
            } = result;

            const topModels =
              getTopModels(
                workload,
                currentModel
              );

            const reason =
              getRecommendationReason(
                workload,
                currentModel,
                recommendedModel
              );


            return (
              <article
                className="result-workload"
                key={workload.id}
              >

                {/* HEADER */}

                <div className="result-workload-header">

                  <div>

                    <span>
                      WORKLOAD{" "}
                      {String(
                        index + 1
                      ).padStart(2, "0")}
                    </span>

                    <h3>
                      {workload.taskType ||
                        "AI workload"}
                    </h3>

                  </div>

                  <div className="workload-saving">

                    <strong>
                      ${optimization.savings.toFixed(2)}
                    </strong>

                    <span>
                      potential savings
                    </span>

                  </div>

                </div>


                {/* CURRENT → RECOMMENDED */}

                <div className="recommendation-flow">

                  <div className="recommendation-box">

                    <span>
                      CURRENT MODEL
                    </span>

                    <strong>
                      {currentModel.name}
                    </strong>

                    <small>
                      {currentModel.provider}
                    </small>

                    <em>
                      ${optimization.currentCost.toFixed(2)}
                      / month
                    </em>

                  </div>


                  <div className="recommendation-arrow">
                    →
                  </div>


                  <div className="recommendation-box recommended">

                    <span>
                      RECOMMENDED
                    </span>

                    <strong>
                      {recommendedModel.name}
                    </strong>

                    <small>
                      {recommendedModel.provider}
                    </small>

                    <em>
                      ${optimization.optimizedCost.toFixed(2)}
                      / month
                    </em>

                  </div>

                </div>


                {/* REASON */}

                <div className="recommendation-reason">

                  <span>
                    WHY
                  </span>

                  <p>
                    {reason}
                  </p>

                </div>


                {/* TOP 3 */}

                <div className="top-models">

                  <div className="top-models-header">

                    <span>
                      TOP OPTIONS
                    </span>

                    <h4>
                      Lowest-cost models
                      within your selected
                      quality range
                    </h4>

                  </div>


                  <div className="model-options">

                    {topModels.map(
                      (
                        option,
                        optionIndex
                      ) => (

                        <div
                          className={`model-option ${
                            option.isCurrent
                              ? "current"
                              : ""
                          }`}
                          key={option.model.id}
                        >

                          <div className="model-option-rank">
                            #{optionIndex + 1}
                          </div>

                          <div className="model-option-info">

                            <strong>
                              {option.model.name}
                            </strong>

                            <span>
                              {option.model.provider}
                            </span>

                          </div>

                          <div className="model-option-tier">
                            {option.model.tier}
                          </div>

                          <div className="model-option-price">

                            <strong>
                              ${option.cost.toFixed(2)}
                            </strong>

                            <span>
                              estimated / month
                            </span>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                </div>


                {/* OPTIMIZATION DETAILS */}

                <div className="optimization-details">

                  <div>

                    <span>
                      CACHE SAVINGS
                    </span>

                    <strong>
                      $
                      {optimization.breakdown.cacheSavings.toFixed(
                        2
                      )}
                    </strong>

                  </div>

                  <div>

                    <span>
                      BATCH SAVINGS
                    </span>

                    <strong>
                      $
                      {optimization.breakdown.batchSavings.toFixed(
                        2
                      )}
                    </strong>

                  </div>

                  <div>

                    <span>
                      METERLINE CAPACITY
                    </span>

                    <strong>
                      $
                      {optimization.breakdown.capacitySavings.toFixed(
                        2
                      )}
                    </strong>

                  </div>

                </div>

              </article>
            );
          }
        )}

      </section>


      {/* ---------------------------------------
          SAVE REPORT
      --------------------------------------- */}

      <section className="results-save">

        <div>

          <span>
            KEEP THIS REPORT
          </span>

          <h2>
            Want this analysis
            in your inbox?
          </h2>

          <p>
            Save your optimization report and
            revisit your potential savings later.
          </p>

        </div>

        <button
          className="save-report-btn"
          onClick={() =>
            setShowLeadForm(true)
          }
        >
          Save my report
          <span>→</span>
        </button>

      </section>


      {/* ---------------------------------------
          SAVE REPORT MODAL
      --------------------------------------- */}

      {showLeadForm && (
        <div
          className="lead-overlay"
          onClick={() => {
            if (!isSavingReport) {
              setShowLeadForm(false);
            }
          }}
        >

          <div
            className="lead-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              className="lead-close"
              type="button"
              onClick={() =>
                setShowLeadForm(false)
              }
              disabled={isSavingReport}
            >
              ×
            </button>


            {!leadSuccess ? (
              <>
                <p className="lead-label">
                  SAVE YOUR REPORT
                </p>

                <h2>
                  Send the analysis
                  to your inbox.
                </h2>

                <p className="lead-description">
                  We'll use your email to save
                  your Modelens report. Company
                  and role are optional and help
                  us understand who we're building
                  for.
                </p>

                <div className="lead-form">

                  <div className="lead-field">

                    <label>
                      Email *
                    </label>

                    <input
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(
                          event.target.value
                        );

                        setLeadError("");
                      }}
                      placeholder="you@company.com"
                      disabled={isSavingReport}
                    />

                  </div>


                  <div className="lead-field">

                    <label>
                      Company
                    </label>

                    <input
                      type="text"
                      value={company}
                      onChange={(event) =>
                        setCompany(
                          event.target.value
                        )
                      }
                      placeholder="Acme Inc."
                      disabled={isSavingReport}
                    />

                  </div>


                  <div className="lead-field">

                    <label>
                      Role
                    </label>

                    <input
                      type="text"
                      value={role}
                      onChange={(event) =>
                        setRole(
                          event.target.value
                        )
                      }
                      placeholder="Engineering / Product / Founder"
                      disabled={isSavingReport}
                    />

                  </div>


                  <div className="lead-field">

                    <label>
                      Monthly AI spend
                    </label>

                    <select
                      value={spendBand}
                      onChange={(event) =>
                        setSpendBand(
                          event.target.value
                        )
                      }
                      disabled={isSavingReport}
                    >

                      <option value="">
                        Select spend range
                      </option>

                      <option value="under-50">
                        Under $50
                      </option>

                      <option value="50-250">
                        $50 – $250
                      </option>

                      <option value="250-1000">
                        $250 – $1,000
                      </option>

                      <option value="1000-5000">
                        $1,000 – $5,000
                      </option>

                      <option value="5000-plus">
                        $5,000+
                      </option>

                    </select>

                  </div>


                  {leadError && (
                    <p className="lead-error">
                      {leadError}
                    </p>
                  )}


                  <button
                    className="lead-submit"
                    type="button"
                    onClick={
                      handleSaveReport
                    }
                    disabled={isSavingReport}
                  >
                    {isSavingReport
                      ? "Saving report..."
                      : "Save and send report"}

                    <span>
                      {isSavingReport
                        ? "..."
                        : "→"}
                    </span>
                  </button>

                </div>
              </>
            ) : (
              <>
                <p className="lead-label">
                  REPORT SAVED
                </p>

                <h2>
                  Your analysis is saved.
                </h2>

                <p className="lead-description">
                  Your optimization report has
                  been successfully saved. You can
                  also share this public report
                  with your team.
                </p>


                {/* --------------------------------
                    SHARE LINK
                -------------------------------- */}

                <div className="lead-field">

                  <label>
                    PUBLIC REPORT LINK
                  </label>

                  <input
                    type="text"
                    value={publicReportUrl}
                    readOnly
                  />

                </div>


                {/* --------------------------------
                    COPY LINK
                -------------------------------- */}

                <button
                  className="lead-submit"
                  type="button"
                  onClick={
                    handleCopyShareLink
                  }
                >
                  {copiedLink
                    ? "Link copied"
                    : "Copy share link"}

                  <span>
                    {copiedLink
                      ? "✓"
                      : "→"}
                  </span>
                </button>


                {/* --------------------------------
                    OPEN REPORT
                -------------------------------- */}

                <button
                  className="lead-submit"
                  type="button"
                  onClick={
                    handleOpenPublicReport
                  }
                >
                  View public report
                  <span>→</span>
                </button>

              </>
            )}

          </div>

        </div>
      )}

    </main>
  );
}

export default Results;