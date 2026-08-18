export default function PredictionSummary({ prediction }) {
  if (!prediction) return null;

  const { age, age_group, age_range, uncertainty } = prediction;
  const summary = `Based on the uploaded image, the model estimates an age of ${age} years, placing the prediction in the ${age_group} category. The estimated age range is ${age_range.min}–${age_range.max} years, with an uncertainty of approximately ±${uncertainty} years.`;

  return (
    <section className="section-block report-section">
      <p className="section-eyebrow">Prediction Summary</p>
      <h3 className="section-title section-title--small">Prediction Summary</h3>
      <div className="report-card">
        <p>{summary}</p>
      </div>
    </section>
  );
}
