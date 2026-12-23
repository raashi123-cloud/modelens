import "./Home.css";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();
  return (
    <main className="home">
      <section className="hero">
        <div className="hero-content">
          <p className="hero-label">AI COST OPTIMIZATION</p>

          <h1>
            See what's
            <br />
            costing your <span>AI.</span>
          </h1>

          <p className="hero-description">
            Understand your LLM spend, find cheaper model options, and uncover
            savings across your AI workloads.
          </p>

          <div className="hero-actions">
            <button className="primary-btn"  onClick={() => navigate("/analyze")}>
              Analyze my AI spend <span>→</span>
            </button>

            <button className="secondary-btn" onClick={() => navigate("/how-it-works")}>See how it works</button>
          </div>
        </div>

        <div className="hero-visual">
            <div className="visual-glow"></div>

                <div className="floating-card floating-card-top">
                    <span className="floating-icon">↗</span>

                    <div>
                    <p>Model optimization</p>
                    <strong>↓ 24% cost</strong>
                    </div>
                </div>

                <div className="visual-card">
                    <p>Potential monthly savings</p>
                    <h2>$2,450</h2>
                    <span>↑ 29% optimization opportunity</span>
                </div>

                <div className="floating-card floating-card-bottom">
                    <span className="floating-icon">✦</span>

                    <div>
                    <p>Smart routing</p>
                    <strong>3 models</strong>
                    </div>
                </div>
            </div>
      </section>
    </main>
  );
}

export default Home;