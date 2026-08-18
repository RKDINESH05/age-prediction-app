export default function ProblemStatement() {
  return (
    <section className="problem-statement" id="overview">
      <div className="problem-card">
        <p className="section-eyebrow">Why Age Estimation?</p>
        <h2 className="section-title section-title--compact">Why Age Estimation?</h2>
        <p className="problem-text">
          Estimating age from facial images is challenging because facial appearance can vary with lighting,
          pose, image quality, facial features, and other visual factors.
        </p>
        <p className="problem-text">
          Our system uses a deep learning-based age prediction model to estimate age from facial images and
          provide an estimated age range with uncertainty.
        </p>
      </div>
    </section>
  );
}
