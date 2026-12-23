import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./PublicReport.css";


type PublicWorkload = {
  id: string;

  provider: string;
  model: string;

  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;

  taskType: string;
  qualityRequirement: string;

  repeatedPrefixShare: number;
  batchWaitShare: number;

  currentModel: string;
  recommendedModel: string;

  currentCost: number;
  optimizedCost: number;
  savings: number;

  cacheSavings: number;
  batchSavings: number;
  capacitySavings: number;
};


type PublicReport = {
  generatedAt: string;

  totals: {
    currentMonthlySpend: number;
    optimizedMonthlySpend: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPercentage: number;
  };

  workloads: PublicWorkload[];
};


type PublicReportResponse = {
  success: boolean;

  report: {
    id: string;
    createdAt: string;
    report: PublicReport;
  };
};


function PublicReport() {
  const { reportId } = useParams();

  const navigate = useNavigate();

  const [
    report,
    setReport,
  ] = useState<PublicReport | null>(null);

  const [
    createdAt,
    setCreatedAt,
  ] = useState("");

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState("");


  /* -----------------------------------------
     LOAD PUBLIC REPORT
  ----------------------------------------- */

  useEffect(() => {
    const loadReport = async () => {

      if (!reportId) {
        setError(
          "This report link is invalid."
        );

        setIsLoading(false);

        return;
      }


      try {

        const response =
          await fetch(
            `${import.meta.env.VITE_API_URL}/api/report/${reportId}`
          );


        const data =
          await response.json();


        if (!response.ok) {
          throw new Error(
            data?.error ||
            "Unable to load this report."
          );
        }


        const result =
          data as PublicReportResponse;


        setReport(
          result.report.report
        );

        setCreatedAt(
          result.report.createdAt
        );

      } catch (error) {

        console.error(
          "Public report error:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load this report."
        );

      } finally {

        setIsLoading(false);

      }
    };


    loadReport();

  }, [reportId]);


  /* -----------------------------------------
     LOADING
  ----------------------------------------- */

  if (isLoading) {
    return (
      <main className="public-report-page">

        <section className="public-report-state">

          <span className="public-report-state-label">
            MODELENS
          </span>

          <h1>
            Loading your report...
          </h1>

          <p>
            We're retrieving the shared
            optimization report.
          </p>

        </section>

      </main>
    );
  }


  /* -----------------------------------------
     ERROR
  ----------------------------------------- */

  if (error || !report) {
    return (
      <main className="public-report-page">

        <section className="public-report-state">

          <span className="public-report-state-label">
            MODELENS
          </span>

          <h1>
            Report unavailable.
          </h1>

          <p>
            {error ||
              "This report could not be found."}
          </p>

          <button
            className="public-report-back"
            onClick={() =>
              navigate("/analyze")
            }
          >
            Analyze your AI spend
            <span>→</span>
          </button>

        </section>

      </main>
    );
  }


  const {
    totals,
    workloads,
  } = report;


  /* -----------------------------------------
     DATE
  ----------------------------------------- */

  const formattedDate =
    createdAt
      ? new Date(
          createdAt
        ).toLocaleDateString(
          "en-IN",
          {
            day: "numeric",
            month: "long",
            year: "numeric",
          }
        )
      : "";


  return (
    <main className="public-report-page">

      {/* ---------------------------------------
          HEADER
      --------------------------------------- */}

      <section className="public-report-header">

        <div>

          <span className="public-report-eyebrow">
            MODELENS · SHARED REPORT
          </span>

          <h1>
            Your AI spend,
            <span> optimized.</span>
          </h1>

          <p>
            A MODELENS cost optimization
            analysis generated on{" "}
            {formattedDate}.
          </p>

        </div>


        <button
          className="public-report-analyze"
          onClick={() =>
            navigate("/analyze")
          }
        >
          Analyze your own spend
          <span>→</span>
        </button>

      </section>


      {/* ---------------------------------------
          SUMMARY
      --------------------------------------- */}

      <section className="public-report-summary">

        <div className="public-summary-card">

          <span>
            CURRENT MONTHLY SPEND
          </span>

          <strong>
            $
            {totals.currentMonthlySpend.toFixed(
              2
            )}
          </strong>

        </div>


        <div className="public-summary-card">

          <span>
            OPTIMIZED MONTHLY SPEND
          </span>

          <strong>
            $
            {totals.optimizedMonthlySpend.toFixed(
              2
            )}
          </strong>

        </div>


        <div className="public-summary-card highlight">

          <span>
            POTENTIAL MONTHLY SAVINGS
          </span>

          <strong>
            $
            {totals.monthlySavings.toFixed(
              2
            )}
          </strong>

          <small>
            {totals.savingsPercentage.toFixed(
              1
            )}
            % reduction
          </small>

        </div>


        <div className="public-summary-card">

          <span>
            POTENTIAL ANNUAL SAVINGS
          </span>

          <strong>
            $
            {totals.annualSavings.toFixed(
              2
            )}
          </strong>

        </div>

      </section>


      {/* ---------------------------------------
          OPPORTUNITY
      --------------------------------------- */}

      <section className="public-opportunity">

        <div>

          <span>
            OPTIMIZATION OPPORTUNITY
          </span>

          <h2>
            {totals.monthlySavings >= 1000
              ? "There is a significant opportunity to reduce AI spend."
              : totals.monthlySavings < 50
              ? "This setup is already relatively efficient."
              : "There are meaningful savings available."}
          </h2>

          <p>
            {totals.monthlySavings >= 1000
              ? "The analysis identified meaningful savings across model selection and optimization levers."
              : totals.monthlySavings < 50
              ? "The potential savings are modest, so changing models may not justify additional complexity."
              : "The recommendations below show where the potential savings come from."}
          </p>

        </div>


        <div className="public-opportunity-number">

          <strong>
            {totals.savingsPercentage.toFixed(
              1
            )}
            %
          </strong>

          <span>
            potential reduction
          </span>

        </div>

      </section>


      {/* ---------------------------------------
          WORKLOADS
      --------------------------------------- */}

      <section className="public-workloads">

        <div className="public-section-heading">

          <span>
            WORKLOAD BREAKDOWN
          </span>

          <h2>
            Recommendation by workload
          </h2>

        </div>


        {workloads.map(
          (
            workload,
            index
          ) => (

            <article
              className="public-workload"
              key={
                workload.id ||
                index
              }
            >

              {/* HEADER */}

              <div className="public-workload-header">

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


                <div className="public-workload-saving">

                  <strong>
                    $
                    {workload.savings.toFixed(
                      2
                    )}
                  </strong>

                  <span>
                    potential savings
                  </span>

                </div>

              </div>


              {/* MODEL FLOW */}

              <div className="public-model-flow">

                <div className="public-model-box">

                  <span>
                    CURRENT MODEL
                  </span>

                  <strong>
                    {workload.currentModel}
                  </strong>

                  <small>
                    {workload.provider}
                  </small>

                  <em>
                    $
                    {workload.currentCost.toFixed(
                      2
                    )}
                    / month
                  </em>

                </div>


                <div className="public-model-arrow">
                  →
                </div>


                <div className="public-model-box recommended">

                  <span>
                    RECOMMENDED
                  </span>

                  <strong>
                    {workload.recommendedModel}
                  </strong>

                  <small>
                    Lower-cost option
                  </small>

                  <em>
                    $
                    {workload.optimizedCost.toFixed(
                      2
                    )}
                    / month
                  </em>

                </div>

              </div>


              {/* WORKLOAD DETAILS */}

              <div className="public-workload-details">

                <div>

                  <span>
                    REQUESTS / MONTH
                  </span>

                  <strong>
                    {workload.requestsPerMonth.toLocaleString()}
                  </strong>

                </div>


                <div>

                  <span>
                    INPUT TOKENS
                  </span>

                  <strong>
                    {workload.inputTokens.toLocaleString()}
                  </strong>

                </div>


                <div>

                  <span>
                    OUTPUT TOKENS
                  </span>

                  <strong>
                    {workload.outputTokens.toLocaleString()}
                  </strong>

                </div>


                <div>

                  <span>
                    QUALITY
                  </span>

                  <strong>
                    {workload.qualityRequirement}
                  </strong>

                </div>

              </div>


              {/* OPTIMIZATION LEVERS */}

              <div className="public-levers">

                <div>

                  <span>
                    CACHE
                  </span>

                  <strong>
                    $
                    {workload.cacheSavings.toFixed(
                      2
                    )}
                  </strong>

                </div>


                <div>

                  <span>
                    BATCH
                  </span>

                  <strong>
                    $
                    {workload.batchSavings.toFixed(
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
                    {workload.capacitySavings.toFixed(
                      2
                    )}
                  </strong>

                </div>

              </div>

            </article>

          )
        )}

      </section>


      {/* ---------------------------------------
          CTA
      --------------------------------------- */}

      <section className="public-report-footer">

        <div>

          <span>
            MODELENS
          </span>

          <h2>
            See what's costing your AI.
          </h2>

          <p>
            Run your own workload analysis and
            find out where your AI spend can be
            optimized.
          </p>

        </div>


        <button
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


export default PublicReport;