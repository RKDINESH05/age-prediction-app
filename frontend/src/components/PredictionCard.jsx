import {
  Loader2,
  AlertTriangle,
  RefreshCw,
  ScanFace,
  Activity,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import ProcessingTracker from './ProcessingTracker';

const processingLabels = [
  'Image uploaded',
  'Detecting face',
  'Processing image',
  'Estimating age',
  'Generating result',
];

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
    </div>
  );
}

export default function PredictionCard({
  file,
  preview,
  loading,
  processingStatus,
  processingStep,
  failedStep,
  result,
  error,
  onPredict,
  onReset,
}) {
  if (loading) {
    return (
      <div className="prediction-panel">
        <div className="panel-header-row">
          <p className="panel-label">Processing</p>
          <span className="status-pill status-pill--processing">Running</span>
        </div>

        <div className="processing-shell">
          <ProcessingTracker
            status={processingStatus}
            activeStep={processingStep}
            failedStep={failedStep}
          />
        </div>

        <div className="processing-copy">
          <div className="spinner-wrap">
            <Loader2 size={26} className="spinner" />
          </div>
          <p className="loading-step">{processingLabels[processingStep] || 'Preparing prediction...'}</p>
        </div>
      </div>
    );
  }

  if (error) {
    const messages = {
      face: {
        icon: <ScanFace size={32} />,
        title: 'FACE NOT DETECTED',
        desc: 'Please upload a clear image containing a human face.',
        action: 'Try Another Image',
      },
      invalid: {
        icon: <AlertTriangle size={32} />,
        title: 'INVALID IMAGE',
        desc: 'Please upload a JPG, JPEG, or PNG image.',
        action: 'Try Another Image',
      },
      size: {
        icon: <AlertTriangle size={32} />,
        title: 'INVALID IMAGE',
        desc: 'Please upload a JPG, JPEG, or PNG image.',
        action: 'Try Another Image',
      },
      server: {
        icon: <Activity size={32} />,
        title: 'PREDICTION SERVICE UNAVAILABLE',
        desc: 'Unable to connect to the prediction server. Please try again.',
        action: 'Try Again',
      },
      reset: {
        icon: <Sparkles size={32} />,
        title: 'Upload a Face Image',
        desc: 'Choose a JPG, JPEG, or PNG image to begin.',
        action: 'Browse Image',
      },
    };

    const msg = messages[error] || messages.server;

    return (
      <div className="prediction-panel prediction-panel--center">
        <div className="error-icon">{msg.icon}</div>
        <p className="error-title">{msg.title}</p>
        <p className="error-desc">{msg.desc}</p>

        <div className="processing-shell processing-shell--compact">
          <ProcessingTracker status="error" activeStep={processingStep} failedStep={failedStep ?? 2} />
        </div>

        <div className="error-actions">
          {file && (
            <button className="btn btn-primary" onClick={onPredict}>
              <RefreshCw size={15} /> {msg.action}
            </button>
          )}
          <button className="btn btn-ghost" onClick={onReset}>
            Reset
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="prediction-panel prediction-panel--result">
        <div className="result-top">
          <div className="result-image-wrap">
            <p className="panel-label">Analyzed Image</p>
            <img src={preview} alt="Analyzed face" className="result-image" />
          </div>

          <div className="result-primary">
            <div className="result-header-row">
              <p className="result-label">PREDICTION RESULT</p>
              <span className="status-pill status-pill--success"><CheckCircle2 size={12} /> Face Detected</span>
            </div>
            <div className="result-age-display">
              <span className="result-age-number">{result.age}</span>
              <span className="result-age-unit">YEARS</span>
            </div>
            <div className="age-group-badge">{result.age_group}</div>
          </div>
        </div>

        <div className="stat-cards">
          <StatCard label="Predicted Age" value={`${result.age} years`} />
          <StatCard label="Age Range" value={`${result.age_range.min}–${result.age_range.max} years`} />
          <StatCard label="Uncertainty" value={`±${result.uncertainty} years`} />
        </div>

        <div className="processing-shell processing-shell--compact">
          <ProcessingTracker status="success" activeStep={4} failedStep={null} />
        </div>

        <div className="result-actions">
          <button className="btn btn-primary" onClick={() => window.print()}>
            <ShieldCheck size={15} /> Print / Save Report
          </button>
          <button className="btn btn-ghost" onClick={onReset}>
            <RefreshCw size={15} /> Analyze Another Image
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="prediction-panel prediction-panel--center">
      <div className="ready-icon">
        <ScanFace size={40} />
      </div>
      <p className="ready-title">Ready for prediction</p>
      <p className="ready-desc">Upload an image to begin analysis.</p>
      <button
        className="btn btn-primary btn-lg"
        onClick={onPredict}
        disabled={!file}
        aria-label="Predict age from uploaded image"
      >
        Predict Age
      </button>
    </div>
  );
}
