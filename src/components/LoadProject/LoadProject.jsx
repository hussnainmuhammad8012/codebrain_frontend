import { useState, useRef } from 'react';
import { FolderOpen, Github, Upload, Loader, Link, Zap, X } from 'lucide-react';
import useAppStore from '../../store/appStore';
import { useGraph } from '../../hooks/useGraph';
import './LoadProject.css';

export default function LoadProject() {
  const [activeTab, setActiveTab] = useState('local');
  const [localPaths, setLocalPaths] = useState(['']);
  const [githubUrl, setGithubUrl] = useState('');
  const fileInputRef = useRef(null);

  const { isLoading, loadError } = useAppStore();
  const { loadProject, loadFromGithub, uploadProject } = useGraph();

  function handleLocalSubmit(e) {
    e.preventDefault();
    const validPaths = localPaths.map(p => p.trim()).filter(Boolean);
    if (validPaths.length === 0) return;
    loadProject(validPaths.join(','));
  }

  function addPathField() {
    setLocalPaths([...localPaths, '']);
  }

  function updatePathField(index, value) {
    const newPaths = [...localPaths];
    newPaths[index] = value;
    setLocalPaths(newPaths);
  }

  function removePathField(index) {
    if (localPaths.length > 1) {
      setLocalPaths(localPaths.filter((_, i) => i !== index));
    } else {
      setLocalPaths(['']);
    }
  }

  function handleGithubSubmit(e) {
    e.preventDefault();
    if (!githubUrl.trim()) return;
    loadFromGithub(githubUrl.trim());
  }

  function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    uploadProject(formData);
  }

  function handleDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    uploadProject(formData);
  }

  return (
    <div className="load-project-screen">
      <div className="load-card">
        <div className="load-icon">🧠</div>
        <h1>CodeBrain</h1>
        <p className="tagline">Neural Knowledge Map for Any Codebase</p>

        <div className="tab-container">
          <button
            className={`tab-btn ${activeTab === 'local' ? 'active' : ''}`}
            onClick={() => setActiveTab('local')}
          >
            <FolderOpen size={14} />
            Local Path
          </button>
          <button
            className={`tab-btn ${activeTab === 'github' ? 'active' : ''}`}
            onClick={() => setActiveTab('github')}
          >
            <Github size={14} />
            GitHub
          </button>
          <button
            className={`tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <Upload size={14} />
            Upload
          </button>
        </div>

        {activeTab === 'local' && (
          <form onSubmit={handleLocalSubmit} className="load-form">
            <label>Project Portals (Root Directories)</label>
            <div className="paths-list">
              {localPaths.map((pathStr, index) => (
                <div key={index} className="path-input-wrapper multi-path-row">
                  <FolderOpen size={14} className="path-icon" />
                  <input
                    type="text"
                    value={pathStr}
                    onChange={e => updatePathField(index, e.target.value)}
                    placeholder="e.g. D:\my-project\backend"
                    className="path-input"
                    disabled={isLoading}
                  />
                  <button 
                    type="button" 
                    className="remove-path-btn" 
                    onClick={() => removePathField(index)}
                    disabled={isLoading}
                    title="Remove Path"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
            
            <button 
              type="button" 
              className="add-path-btn" 
              onClick={addPathField}
              disabled={isLoading}
            >
              + Add Another Repository / Portal
            </button>

            <button type="submit" disabled={isLoading || localPaths.every(p => !p.trim())} className="load-btn">
              {isLoading ? (
                <><Loader size={14} className="spin" /> Scanning Workspace...</>
              ) : (
                <><Zap size={14} /> Analyze Multi-Portal Workspace</>
              )}
            </button>
          </form>
        )}

        {activeTab === 'github' && (
          <form onSubmit={handleGithubSubmit} className="load-form">
            <label>GitHub Repository URL</label>
            <div className="path-input-wrapper">
              <Link size={14} className="path-icon" />
              <input
                type="text"
                value={githubUrl}
                onChange={e => setGithubUrl(e.target.value)}
                placeholder="https://github.com/user/repo"
                className="path-input"
                disabled={isLoading}
              />
            </div>
            <button type="submit" disabled={isLoading || !githubUrl.trim()} className="load-btn github-btn">
              {isLoading ? (
                <><Loader size={14} className="spin" /> Cloning...</>
              ) : (
                <><Github size={14} /> Clone & Analyze</>
              )}
            </button>
          </form>
        )}

        {activeTab === 'upload' && (
          <div className="load-form">
            <label>Upload Project (ZIP)</label>
            <div
              className="drop-zone"
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".zip,.tar,.gz"
                style={{ display: 'none' }}
              />
              <Upload size={32} className="drop-icon" />
              <p>Drag & drop your project zip here</p>
              <span>or click to browse</span>
              <p className="file-hint">Max size: 100MB</p>
            </div>
            {isLoading && (
              <button disabled className="load-btn upload-btn">
                <Loader size={14} className="spin" /> Processing upload...
              </button>
            )}
          </div>
        )}

        {loadError && (
          <div className="load-error">
            <strong>Error:</strong> {loadError}
          </div>
        )}

        <div className="load-hints">
          <p>
            <strong>Supports:</strong> JavaScript, TypeScript, Python, Java, Kotlin, Dart/Flutter,
            C/C++, Go, Rust, PHP, Ruby, C#, Swift + more
          </p>
          <p>Auto-ignores: node_modules, .git, target, vendor, build, dist, __pycache__</p>
        </div>

        <div className="load-features">
          <div className="feature-item">
            <span className="feature-icon">🔌</span>
            <span>AI Gateway with auto-failover across free providers</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">📋</span>
            <span>Export brain → paste into ANY AI for instant context</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🧬</span>
            <span>PageRank centrality, domain clustering, bridge detection</span>
          </div>
        </div>
      </div>
    </div>
  );
}
