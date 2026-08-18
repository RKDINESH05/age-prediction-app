const TRACKING_STEPS = [
  'Image uploaded',
  'Detecting face',
  'Processing image',
  'Estimating age',
  'Generating result',
];

export default function ProcessingTracker({ status = 'idle', activeStep = 0, failedStep = null }) {
  const steps = TRACKING_STEPS.map((label, index) => {
    let state = 'pending';

    if (status === 'success') {
      state = 'completed';
    } else if (status === 'loading') {
      state = index < activeStep ? 'completed' : index === activeStep ? 'active' : 'pending';
    } else if (status === 'error') {
      if (failedStep === index) {
        state = 'failed';
      } else if (index < failedStep) {
        state = 'completed';
      }
    }

    return { label, state };
  });

  return (
    <div className="processing-tracker" aria-live="polite">
      {steps.map(({ label, state }) => (
        <div key={label} className={`tracker-step tracker-step--${state}`}>
          <div className="tracker-icon">
            {state === 'completed' && <span className="tracker-check">✓</span>}
            {state === 'active' && <span className="tracker-pulse" />}
            {state === 'failed' && <span className="tracker-fail">!</span>}
            {state === 'pending' && <span className="tracker-dot" />}
          </div>
          <span className="tracker-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
