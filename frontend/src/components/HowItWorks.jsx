import { UploadCloud, ScanFace, BarChart2 } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    icon: <UploadCloud size={22} />,
    title: 'Upload Image',
    desc: 'Select a clear, well-lit face photo in JPG or PNG format.',
  },
  {
    num: '02',
    icon: <ScanFace size={22} />,
    title: 'AI Face Analysis',
    desc: 'The system detects and crops the face region for accurate processing.',
  },
  {
    num: '03',
    icon: <BarChart2 size={22} />,
    title: 'Age Prediction',
    desc: 'EfficientNetB4 estimates age with Monte Carlo Dropout uncertainty quantification.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="how-it-works">
      <p className="section-eyebrow">Process</p>
      <h2 className="section-title">How It Works</h2>
      <p className="section-sub">
        Your image is processed by a deep learning model to estimate age. Results are
        estimates and may vary based on image quality, lighting, and pose.
      </p>

      <div className="steps-grid">
        {STEPS.map((step) => (
          <div key={step.num} className="step-card">
            <div className="step-num">{step.num}</div>
            <div className="step-icon">{step.icon}</div>
            <h3 className="step-title">{step.title}</h3>
            <p className="step-desc">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
