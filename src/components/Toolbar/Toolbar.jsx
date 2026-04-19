import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Wifi, WifiOff, Download, Info, Save, X, Zap, Shield } from 'lucide-react';
import useAppStore from '../../store/appStore';
import { useGraph } from '../../hooks/useGraph';
import './Toolbar.css';

const langColors = {
  javascript: '#f7df1e', typescript: '#3178c6', python: '#3776ab',
  java: '#e76f00', kotlin: '#7F52FF', dart: '#0175C2',
  go: '#00ADD8', rust: '#DEA584', cpp: '#00599C', c: '#00599C',
  php: '#777BB4', ruby: '#CC342D', csharp: '#239120',
  swift: '#FA7343', scala: '#DC322F',
};

export default function Toolbar() {
  const {
    projectName, sourceType, projectLoaded, wsConnected, stats,
    searchQuery, setSearchQuery, setLayoutName, layoutName,
    status, goal, gatewayStatus, lastProviderUsed,
  } = useAppStore();
  const { fetchGraph, updateProjectInfo, downloadBrain, fetchGatewayStatus, resetGateway } = useGraph();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);
  const [localStatus, setLocalStatus] = useState(status);
  const [localGoal, setLocalGoal] = useState(goal);

  useEffect(() => {
    if (projectLoaded) {
      fetchGatewayStatus();
      const interval = setInterval(fetchGatewayStatus, 30000);
      return () => clearInterval(interval);
    }
  }, [projectLoaded]);

  const sourceLabel = { local: 'Local', github: 'GitHub', upload: 'Uploaded' };

  const handleSaveInfo = async () => {
    await updateProjectInfo(localStatus, localGoal);
    setIsModalOpen(false);
  };

  const openModal = () => {
    setLocalStatus(status);
    setLocalGoal(goal);
    setIsModalOpen(true);
  };

  const availableProviders = gatewayStatus?.providers?.filter(p => p.isAvailable).length || 0;
  const totalProviders = gatewayStatus?.totalProviders || 0;

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <span className="app-name">🧠 CodeBrain</span>
        {projectLoaded && (
          <>
            <span className="project-name">{projectName}</span>
            <span className={`source-badge source-${sourceType}`}>
              {sourceLabel[sourceType] || 'Local'}
            </span>
            {stats && (
              <>
                <span className="stats-badge">
                  {stats.totalFiles} files | {stats.totalEdges} links
                </span>
                {stats.languages && (
                  <span className="lang-badges">
                    {Object.entries(stats.languages).slice(0, 5).map(([lang, count]) => (
                      <span
                        key={lang}
                        className="lang-dot"
                        style={{ backgroundColor: langColors[lang] || '#888' }}
                        title={`${lang}: ${count} files`}
                      />
                    ))}
                  </span>
                )}
              </>
            )}
          </>
        )}
      </div>

      {projectLoaded && (
        <div className="toolbar-center">
          <div className="search-wrapper">
            <Search size={12} className="search-icon" />
            <input
              type="text"
              placeholder="Search files, domains..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      )}

      <div className="toolbar-right">
        {projectLoaded && (
          <>
            <select
              value={layoutName}
              onChange={e => setLayoutName(e.target.value)}
              className="layout-select"
            >
              <option value="dagre">Hierarchical</option>
              <option value="cose">Force-directed</option>
              <option value="circle">Circle</option>
            </select>

            <button className="toolbar-btn" onClick={openModal} title="Project Info">
              <Info size={14} />
            </button>

            <button className="toolbar-btn" onClick={downloadBrain} title="Download Brain (AI Handoff)">
              <Download size={14} />
            </button>

            <button className="toolbar-btn" onClick={() => setIsGatewayOpen(true)} title="AI Gateway Status">
              <Zap size={14} />
              <span className="gateway-count">{availableProviders}/{totalProviders}</span>
            </button>

            <button className="toolbar-btn" onClick={fetchGraph} title="Refresh graph">
              <RefreshCw size={14} />
            </button>
          </>
        )}

        <div className={`ws-indicator ${wsConnected ? 'connected' : 'disconnected'}`}>
          {wsConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span>{wsConnected ? 'Live' : 'Offline'}</span>
        </div>
      </div>

      {/* Project Info Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Project Brain State</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Current Status</label>
                <textarea
                  value={localStatus}
                  onChange={e => setLocalStatus(e.target.value)}
                  placeholder="What are you currently working on?"
                  rows={4}
                />
              </div>
              <div className="form-group">
                <label>End Goal</label>
                <textarea
                  value={localGoal}
                  onChange={e => setLocalGoal(e.target.value)}
                  placeholder="What is the final goal of this project?"
                  rows={4}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="save-btn" onClick={handleSaveInfo}>
                <Save size={14} /> Save Brain State
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gateway Status Modal */}
      {isGatewayOpen && (
        <div className="modal-overlay" onClick={() => setIsGatewayOpen(false)}>
          <div className="modal-content gateway-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><Zap size={16} /> AI Gateway</h3>
              <button className="close-btn" onClick={() => setIsGatewayOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p className="gateway-desc">
                Auto-rotates across free AI providers. When one quota dies, the next takes over.
              </p>
              {gatewayStatus?.providers?.map(p => (
                <div key={p.name} className={`gateway-provider ${p.isAvailable ? 'available' : 'cooldown'}`}>
                  <div className="provider-header">
                    <span className={`provider-dot ${p.isAvailable ? 'green' : 'red'}`} />
                    <strong>{p.name}</strong>
                    <span className="provider-model">{p.model}</span>
                  </div>
                  <div className="provider-stats">
                    <span>✓ {p.successCount}</span>
                    <span>✗ {p.failCount}</span>
                    {p.avgResponseMs > 0 && <span>⏱ {p.avgResponseMs}ms</span>}
                    {!p.isAvailable && <span className="cooldown-text">Cooldown: {Math.ceil(p.cooldownRemaining / 1000)}s</span>}
                  </div>
                  {p.lastError && <div className="provider-error">{p.lastError.substring(0, 80)}</div>}
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="save-btn" onClick={resetGateway}>
                <RefreshCw size={14} /> Reset All Cooldowns
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
