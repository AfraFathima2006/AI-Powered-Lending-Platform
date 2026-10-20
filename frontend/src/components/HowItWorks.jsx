const steps = [
  { number: "01", title: "Enquiry", description: "Share a few details about the loan you need." },
  { number: "02", title: "Profile", description: "Complete your profile so we know how to help." },
  { number: "03", title: "KYC", description: "Upload your documents for a secure identity check." },
  { number: "04", title: "Decision", description: "Track your status and get a clear decision." },
];

function HowItWorks() {
  return (
    <section className="steps" id="how-it-works">
      <div className="container">
        <p className="eyebrow steps-eyebrow">The process</p>
        <h2 className="section-title">How it works</h2>

        <ol className="steps-list">
          {steps.map((step) => (
            <li className="steps-item" key={step.number}>
              <span className="steps-number">{step.number}</span>
              <h3 className="steps-item-title">{step.title}</h3>
              <p className="steps-item-desc">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;