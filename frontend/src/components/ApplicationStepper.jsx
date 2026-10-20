function ApplicationStepper({ stages, currentStage }) {
  const currentIndex = stages.indexOf(currentStage);

  return (
    <ol className="stepper">
      {stages.map((stage, index) => {
        const isComplete = index < currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <li
            key={stage}
            className={`stepper-item ${isComplete ? "is-complete" : ""} ${isCurrent ? "is-current" : ""}`}
          >
            <span className="stepper-dot" aria-hidden="true" />
            <span className="stepper-label">{stage}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default ApplicationStepper;