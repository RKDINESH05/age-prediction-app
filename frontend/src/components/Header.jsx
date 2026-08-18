import { Brain } from 'lucide-react';

export default function Header({ modelOnline }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-logo">
          <div className="logo-icon">
            <Brain size={20} />
          </div>
          <div className="logo-text-wrap">
            <span className="logo-text">AgeVision AI</span>
            <span className="logo-subtitle">AI-Powered Age Prediction</span>
          </div>
        </div>

        <nav className="header-nav" aria-label="Main navigation">
          <a href="#overview" className="nav-link">Overview</a>
          <a href="#prediction" className="nav-link">Prediction</a>
          <a href="#model" className="nav-link">Model</a>
          <div className={`status-badge ${modelOnline === null ? 'status-checking' : modelOnline ? 'status-online' : 'status-offline'}`}>
            <span className="status-dot" />
            <span>{modelOnline === null ? 'Checking...' : modelOnline ? 'Model Online' : 'Model Offline'}</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
