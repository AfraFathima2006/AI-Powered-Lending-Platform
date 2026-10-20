function Hero() {
  return (
    <section className="hero" id="home">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">Digital lending, simplified</p>
          <h1 className="hero-title">
            Your financial journey,
            <br />
            <span className="hero-title-accent">made simple.</span>
          </h1>
          <p className="hero-subtext">
            Tell us what you need and we'll guide you from enquiry to
            approval — clear steps, secure document checks, and a decision
            you can track the whole way through.
          </p>
          <a href="#enquiry" className="btn btn-primary">
            Start Your Loan Enquiry
          </a>
          <p className="hero-trust">
            Bank-grade security · Decision within 24 hours
          </p>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="ledger-card">
            <div className="ledger-card-header">
              <span>Loan Ledger</span>
              <span className="ledger-card-stamp">Live</span>
            </div>
            <svg viewBox="0 0 220 100" className="ledger-chart">
              <polyline
                points="0,80 40,60 80,65 120,35 160,40 220,10"
                fill="none"
                stroke="#B8862B"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="220" cy="10" r="4" fill="#B8862B" />
            </svg>
            <div className="ledger-card-row">
              <span>Amount approved</span>
              <span className="ledger-card-value">AED 48,500</span>
            </div>
            <div className="ledger-card-row">
              <span>Time to decision</span>
              <span className="ledger-card-value">24 hrs</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;