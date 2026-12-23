import "./About.css";

function About() {
  return (
    <main className="about-page">

      <section className="about-hero">

        <p className="about-label">
          ABOUT MODELENS
        </p>

        <h1>
          See what's
          <span> costing your AI.</span>
        </h1>

        <p>
          MODELENS is a cost optimization
          tool for teams building with
          language models.
        </p>

      </section>

      <section className="about-story">

        <div className="about-story-heading">
          <p className="about-label">
            THE IDEA
          </p>

          <h2>
            AI usage grows fast.
            Understanding the bill
            doesn't always keep up.
          </h2>
        </div>

        <div className="about-story-text">

          <p>
            Teams often use different models
            for different workloads. As usage
            grows, pricing becomes harder to
            compare and opportunities to save
            can easily get overlooked.
          </p>

          <p>
            MODELENS gives teams a clearer view
            of their AI spending and highlights
            practical ways to reduce it.
          </p>

        </div>

      </section>

      <section className="about-values">

        <article>
          <span>01</span>

          <h3>
            Clarity
          </h3>

          <p>
            Understand where your AI spend
            comes from instead of looking at
            one large monthly number.
          </p>
        </article>

        <article>
          <span>02</span>

          <h3>
            Practical optimization
          </h3>

          <p>
            Recommendations consider quality
            requirements rather than blindly
            choosing the cheapest model.
          </p>
        </article>

        <article>
          <span>03</span>

          <h3>
            Transparent reasoning
          </h3>

          <p>
            Every recommendation comes with
            an explanation of why the change
            could reduce your spend.
          </p>
        </article>

      </section>

      <section className="about-closing">

        <p>
          MODELENS
        </p>

        <h2>
          Better visibility.
          <br />
          Smarter AI spending.
        </h2>

      </section>

    </main>
  );
}

export default About;