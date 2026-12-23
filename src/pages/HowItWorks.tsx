import "./HowItWorks.css";

function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Tell us about your workloads",
      description:
        "Enter your AI provider, model, monthly requests, token usage, quality requirement, and optimization flexibility.",
    },
    {
      number: "02",
      title: "We calculate your current spend",
      description:
        "MODELENS uses model pricing and your workload volume to estimate your current monthly AI spend.",
    },
    {
      number: "03",
      title: "We compare alternatives",
      description:
        "Qualifying models across providers are evaluated to find lower-cost options without ignoring your quality requirement.",
    },
    {
      number: "04",
      title: "We apply optimization levers",
      description:
        "Caching, batch processing, and Meterline committed capacity are considered where they can actually reduce cost.",
    },
    {
      number: "05",
      title: "You get the full picture",
      description:
        "See your current spend, optimized spend, potential savings, recommended models, and the reasoning behind each recommendation.",
    },
  ];

  return (
    <main className="how-page">

      <section className="how-hero">

        <p className="how-label">
          HOW MODELENS WORKS
        </p>

        <h1>
          From AI usage
          <span> to clearer costs.</span>
        </h1>

        <p className="how-intro">
          MODELENS turns your AI workload
          information into a practical cost
          optimization report — without asking
          you to become an expert in model pricing.
        </p>

      </section>

      <section className="how-steps">

        {steps.map((step) => (
          <article
            className="how-step"
            key={step.number}
          >

            <div className="how-step-number">
              {step.number}
            </div>

            <div className="how-step-content">

              <h2>
                {step.title}
              </h2>

              <p>
                {step.description}
              </p>

            </div>

          </article>
        ))}

      </section>

      <section className="how-principle">

        <div>
          <p className="how-label">
            THE PRINCIPLE
          </p>

          <h2>
            Cheaper isn't always better.
          </h2>
        </div>

        <p>
          MODELENS doesn't simply choose the
          lowest-priced model. Recommendations
          consider your quality requirement,
          workload characteristics, and available
          pricing levers before suggesting a change.
        </p>

      </section>

    </main>
  );
}

export default HowItWorks;