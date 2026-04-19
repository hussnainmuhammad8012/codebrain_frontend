import { useState, useRef } from 'react';
import { FolderOpen, Github, Upload, Loader, Link } from 'lucide-react';
import useAppStore from '../../store/appStore';
import { useGraph } from '../../hooks/useGraph';
import './LoadProject.css';

export default function LoadProject() {
  const [activeTab, setActiveTab] = useState('local');
  const [localPath, setLocalPath] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const fileInputRef = useRef(null);

  const { isLoading, loadError } = useAppStore();
  const { loadProject, loadFromGithub, uploadProject } = useGraph();

  function handleLocalSubmit(e) {
    e.preventDefault();
    if (!localPath.trim()) return;
    loadProject(localPath.trim());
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
            <label>Project Path</label>
            <div className="path-input-wrapper">
              <FolderOpen size={14} className="path-icon" />
              <input
                type="text"
                value={localPath}
                onChange={e => setLocalPath(e.target.value)}
                placeholder="D:\projects\my-app or /home/user/my-project"
                className="path-input"
                disabled={isLoading}
              />
            </div>
            <button type="submit" disabled={isLoading || !localPath.trim()} className="load-btn">
              {isLoading ? (
                <><Loader size={14} className="spin" /> Scanning...</>
              ) : (
                <><FolderOpen size={14} /> Load Project</>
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
