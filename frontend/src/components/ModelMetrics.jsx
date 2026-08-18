// Performance metrics configuration
// Update these values once model evaluation is complete
const modelPerformance = {
  mae: '—',
  rmse: '—',
  r2: '—',
  within5: '—',
  within10: '—',
  validationImages: '—',
};

// Metric card explanations
const metricExplanations = {
  mae: 'Average absolute difference between predicted and actual age.',
  rmse: 'Gives more weight to larger prediction errors.',
  r2: 'Indicates how well the model explains variation in actual ages.',
  within5: 'Percentage of predictions whose error is at most 5 years.',
  within10: 'Percentage of predictions whose error is at most 10 years.',
};

function MetricCard({ label, value, unit, description }) {
  return (
    <div className="performance-metric-card">
      <div className="metric-card-header">
        <h4 className="metric-label">{label}</h4>
      </div>
      <div className="metric-value-section">
        <p className="metric-value">{value}</p>
        {unit && <p className="metric-unit">{unit}</p>}
      </div>
      <p className="metric-description">{description}</p>
    </div>
  );
}

export default function ModelMetrics() {
  return (
    <section className="section-block metrics-section">
      <p className="section-eyebrow">Model Evaluation</p>
      <h3 className="section-title section-title--small">Model Performance</h3>

      <div className="performance-metrics-container">
        <div className="performance-metrics-grid">
          <MetricCard
            label="Mean Absolute Error"
            value={modelPerformance.mae}
            unit="years"
            description="Average age prediction error"
          />
          <MetricCard
            label="Root Mean Squared Error"
            value={modelPerformance.rmse}
            unit="years"
            description="Penalizes larger prediction errors"
          />
          <MetricCard
            label="R² Score"
            value={modelPerformance.r2}
            description="How well the model explains age variation"
          />
          <MetricCard
            label="Within ±5 Years"
            value={modelPerformance.within5}
            description="Predictions within 5 years of actual age"
          />
          <MetricCard
            label="Within ±10 Years"
            value={modelPerformance.within10}
            description="Predictions within 10 years of actual age"
          />
          <MetricCard
            label="Validation Images"
            value={modelPerformance.validationImages}
            description="Images used for model evaluation"
          />
        </div>
      </div>

      <div className="metrics-explanation">
        <h4 className="explanation-title">What do these metrics mean?</h4>
        <div className="explanation-grid">
          <div className="explanation-item">
            <p className="explanation-label">MAE</p>
            <p className="explanation-text">{metricExplanations.mae}</p>
          </div>
          <div className="explanation-item">
            <p className="explanation-label">RMSE</p>
            <p className="explanation-text">{metricExplanations.rmse}</p>
          </div>
          <div className="explanation-item">
            <p className="explanation-label">R² Score</p>
            <p className="explanation-text">{metricExplanations.r2}</p>
          </div>
          <div className="explanation-item">
            <p className="explanation-label">Within ±5 Years</p>
            <p className="explanation-text">{metricExplanations.within5}</p>
          </div>
          <div className="explanation-item">
            <p className="explanation-label">Within ±10 Years</p>
            <p className="explanation-text">{metricExplanations.within10}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
