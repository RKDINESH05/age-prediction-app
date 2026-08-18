import { ArrowRight, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-badge">
        <Sparkles size={12} />
        <span>AI-POWERED COMPUTER VISION</span>
      </div>
      <h1 className="hero-title">Predict Age with AI</h1>
      <p className="hero-subtitle">
        Estimate age from a facial image using deep learning and uncertainty-aware prediction.
      </p>
      <a className="hero-cta" href="#prediction">
        Start Prediction
        <ArrowRight size={16} />
      </a>
    </section>
  );
}
