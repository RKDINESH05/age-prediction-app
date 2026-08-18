import { Brain } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Brain size={16} />
          <span>AgeVision AI</span>
        </div>
        <p className="footer-tech">AI-powered facial age estimation</p>
        <p className="footer-powered">Powered by EfficientNetB4</p>
        <p className="footer-disclaimer">
          AI-generated estimates may vary depending on image quality, lighting, pose, and other factors.
        </p>
      </div>
    </footer>
  );
}
