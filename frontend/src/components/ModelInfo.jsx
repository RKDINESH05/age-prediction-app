export default function ModelInfo() {
  const infoItems = [
    ['Model', 'EfficientNetB4'],
    ['Task', 'Age Regression'],
    ['Input', '224 × 224 RGB'],
    ['Output', 'Estimated age'],
    ['Uncertainty', 'MC Dropout-based uncertainty'],
  ];

  return (
    <section className="section-block info-section" id="model">
      <p className="section-eyebrow">Model Information</p>
      <h3 className="section-title section-title--small">Model Information</h3>
      <div className="info-card">
        <dl className="info-list">
          {infoItems.map(([label, value]) => (
            <div key={label} className="info-row">
              <dt>{label}:</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
