import { useEffect, useState } from 'react';
import { Server } from 'lucide-react';
import { checkHealth } from '../services/api';

export default function ModelStatus({ onStatusChange }) {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const data = await checkHealth();
        if (!cancelled) {
          const online = data.status === 'healthy' && data.model_loaded === true;
          setStatus(online);
          onStatusChange?.(online);
        }
      } catch {
        if (!cancelled) {
          setStatus(false);
          onStatusChange?.(false);
        }
      }
    }

    poll();
    const id = setInterval(poll, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [onStatusChange]);

  return (
    <div className="model-status-card">
      <div className="model-status-left">
        <Server size={16} />
        <span className="model-status-label">Model Status</span>
      </div>
      <div className={`status-badge ${status === null ? 'status-checking' : status ? 'status-online' : 'status-offline'}`}>
        <span className="status-dot" />
        <span>{status === null ? 'Checking...' : status ? 'Model Online' : 'Model Offline'}</span>
      </div>
    </div>
  );
}
