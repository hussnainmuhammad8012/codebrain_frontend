import { useEffect } from 'react';
import { GitBranch, Layers, Workflow, Users, FileJson, Database, Shield, AlertTriangle, Radio, Clock, Download } from 'lucide-react';
import useAppStore from '../../store/appStore';
import { useGraph } from '../../hooks/useGraph';
import './PerspectiveBar.css';

const ICONS = { GitBranch, Layers, Workflow, Users, FileJson, Database, Shield, AlertTriangle, Radio, Clock };
const API_BASE = "http://localhost:3001";

export default function PerspectiveBar() {
  const { activePerspective, perspectiveList, perspectiveLoading, projectLoaded, focusedProject } = useAppStore();
  const { fetchPerspectives, fetchPerspectiveData } = useGraph();

  useEffect(() => {
    if (projectLoaded) {
      fetchPerspectives();
      fetchPerspectiveData('dependency');
    }
  }, [projectLoaded]);

  if (!projectLoaded || perspectiveList.length === 0) return null;

  const reportUrl = `${API_BASE}/api/report/generate${focusedProject ? `?focusedProject=${encodeURIComponent(focusedProject)}` : ''}`;

  return (
    <div className="perspective-bar">
      <div className="perspective-bar-inner">
        {perspectiveList.map(p => {
          const Icon = ICONS[p.icon] || GitBranch;
          const isActive = activePerspective === p.id;
          return (
            <button
              key={p.id}
              className={`perspective-btn ${isActive ? 'active' : ''} ${!p.available ? 'unavailable' : ''}`}
              onClick={() => p.available && fetchPerspectiveData(p.id)}
              disabled={perspectiveLoading || !p.available}
              title={p.description}
            >
              <Icon size={14} />
              <span className="perspective-label">{p.name}</span>
              {perspectiveLoading && isActive && <span className="perspective-loading" />}
            </button>
          );
        })}
      </div>
      <button 
        className="perspective-btn export-btn" 
        onClick={() => window.open(reportUrl, '_blank')}
        title="Export Codebase Health Report"
      >
        <Download size={14} />
        <span className="perspective-label">Export Auditor Report</span>
      </button>
    </div>
  );
}
