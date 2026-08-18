import { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProblemStatement from './components/ProblemStatement';
import ImageUploader from './components/ImageUploader';
import PredictionCard from './components/PredictionCard';
import ModelStatus from './components/ModelStatus';
import PredictionSummary from './components/PredictionSummary';
import ModelInfo from './components/ModelInfo';
import ModelMetrics from './components/ModelMetrics';
import AgeRangeChart from './components/AgeRangeChart';
import Footer from './components/Footer';
import { predictAge } from './services/api';
import './App.css';

export default function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [imageDimensions, setImageDimensions] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('idle');
  const [processingStep, setProcessingStep] = useState(0);
  const [failedStep, setFailedStep] = useState(null);
  const [error, setError] = useState(null);
  const [modelOnline, setModelOnline] = useState(null);

  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function resetImageState() {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setImageDimensions(null);
    setPrediction(null);
    setError(null);
    setProcessingStatus('idle');
    setProcessingStep(0);
    setFailedStep(null);
  }

  function handleFileSelect(f) {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    const nextPreview = URL.createObjectURL(f);
    setFile(f);
    setPreview(nextPreview);
    setImageDimensions(null);

    const img = new Image();
    img.onload = () => {
      setImageDimensions(`${img.naturalWidth} × ${img.naturalHeight}`);
    };
    img.src = nextPreview;

    setPrediction(null);
    setError(null);
    setProcessingStatus('idle');
    setProcessingStep(0);
    setFailedStep(null);
  }

  function handleUploaderError(type) {
    setError(type);
    setFile(null);
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setPreview(null);
    setImageDimensions(null);
    setPrediction(null);
    setProcessingStatus('idle');
    setProcessingStep(0);
    setFailedStep(null);
  }

  const handlePredict = useCallback(async () => {
    if (!file || loading) return;

    setLoading(true);
    setError(null);
    setPrediction(null);
    setProcessingStatus('loading');
    setProcessingStep(0);
    setFailedStep(null);

    const stepInterval = setInterval(() => {
      setProcessingStep((step) => Math.min(step + 1, 4));
    }, 700);

    try {
      const data = await predictAge(file);
      setPrediction(data);
      setProcessingStatus('success');
      setProcessingStep(4);
    } catch (err) {
      const detail = (err?.response?.data?.detail || '').toLowerCase();
      let nextError = 'server';
      let failed = 4;

      if (detail.includes('face')) {
        nextError = 'face';
        failed = 1;
      } else if (detail.includes('jpg') || detail.includes('png') || detail.includes('invalid')) {
        nextError = 'invalid';
        failed = 2;
      } else if (err?.response?.status >= 400 && err?.response?.status < 500) {
        nextError = 'invalid';
        failed = 2;
      }

      setError(nextError);
      setProcessingStatus('error');
      setFailedStep(failed);
      setProcessingStep(failed);
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  }, [file, loading]);

  function handleReset() {
    setLoading(false);
    resetImageState();
  }

  return (
    <div className="app-shell">
      <Header modelOnline={modelOnline} />

      <main className="page-main">
        <Hero />
        <ProblemStatement />

        <section className="workspace-section" id="prediction">
          <div className="workspace-header">
            <ModelStatus onStatusChange={setModelOnline} />
          </div>

          <div className="prediction-grid">
            <ImageUploader
              file={file}
              preview={preview}
              dimensions={imageDimensions}
              onFileSelect={handleFileSelect}
              onError={handleUploaderError}
              onRemove={resetImageState}
            />
            <PredictionCard
              file={file}
              preview={preview}
              loading={loading}
              processingStatus={processingStatus}
              processingStep={processingStep}
              failedStep={failedStep}
              result={prediction}
              error={error}
              onPredict={handlePredict}
              onReset={handleReset}
            />
          </div>
        </section>

        {prediction && (
          <section className="report-section-wrap">
            <PredictionSummary prediction={prediction} />
            <div className="report-grid">
              <div className="report-panel chart-panel">
                <AgeRangeChart
                  minAge={prediction.age_range.min}
                  predictedAge={prediction.age}
                  maxAge={prediction.age_range.max}
                />
              </div>
              <div className="report-panel info-panel">
                <ModelInfo />
              </div>
            </div>
            <ModelMetrics />
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
