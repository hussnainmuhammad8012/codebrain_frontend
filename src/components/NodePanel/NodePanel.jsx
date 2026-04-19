import { Code, SquareFunction, Package, AlertTriangle, CheckCircle, XCircle, Zap, Globe, Shield } from 'lucide-react';
import useAppStore from '../../store/appStore';
import { useGraph } from '../../hooks/useGraph';
import './NodePanel.css';

const langLabels = {
  javascript: 'JavaScript', typescript: 'TypeScript', python: 'Python',
  java: 'Java', kotlin: 'Kotlin', dart: 'Dart',
  go: 'Go', rust: 'Rust', cpp: 'C++', c: 'C',
  php: 'PHP', ruby: 'Ruby', csharp: 'C#',
  swift: 'Swift', scala: 'Scala', lua: 'Lua',
  shell: 'Shell', yaml: 'YAML', json: 'JSON',
};

export default function NodePanel() {
  const { selectedNodeId, selectedNodeData, impactData, isImpactLoading, setCodeModalData } = useAppStore();
  const { fetchImpact } = useGraph();

  if (!selectedNodeId) {
    return (
      <div className="node-panel empty">
        <p>Click a node on the graph to inspect a file.</p>
      </div>
    );
  }

  const node = selectedNodeData?.node;

  const handleOpenCode = (title, startLine, endLine) => {
    if (!node || !node.codeContent) {
      alert("Code content not available. Make sure the backend serves it.");
      return;
    }
    setCodeModalData({
      title: `${node.label} - ${title}`,
      content: node.codeContent,
      startLine,
      endLine
    });
  };

  return (
    <div className="node-panel">
      {node ? (
        <>
          <div className="node-panel-header">
            <Code size={16} />
            <span className="node-label selectable-code" onClick={() => handleOpenCode('Full File', 1)}>
              {node.label}
            </span>
            <span className={`language-badge lang-${node.language}`}>
              {langLabels[node.language] || node.language}
            </span>
          </div>

          <div className="node-path selectable-code" onClick={() => handleOpenCode('Full File', 1)}>{node.relativePath}</div>

          {node.domain && (
            <div className="node-domain">
              <Globe size={12} />
              <span className="domain-tag">{node.domain}</span>
              {node.bridgeScore > 30 && (
                <span className="bridge-tag" title="Bridge module — connects different parts of the codebase">
                  <Shield size={12} /> Bridge ({node.bridgeScore})
                </span>
              )}
            </div>
          )}

          {node.summary && (
            <div className="node-description">
              {node.summary}
            </div>
          )}

          <div className="node-stats">
            <div className="stat-item selectable-code" onClick={() => handleOpenCode('Lines', 1)}>
              <span className="stat-value">{node.linesOfCode}</span>
              <span className="stat-label">lines</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{node.functionCount}</span>
              <span className="stat-label">functions</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{node.exportCount}</span>
              <span className="stat-label">exports</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{node.centrality || 0}</span>
              <span className="stat-label">importance</span>
            </div>
          </div>

          {node.isOrphan && (
            <div className="orphan-warning">
              <AlertTriangle size={14} />
              Dead code — not imported by any file
            </div>
          )}

          {node.functions?.length > 0 && (
            <div className="panel-section">
              <h4><SquareFunction size={12} /> Functions</h4>
              <ul className="function-list">
                {node.functions.map((fn, i) => (
                  <li key={i} className="selectable-code" onClick={() => handleOpenCode(`Function: ${fn.name}`, fn.startLine, fn.endLine)}>
                    <span className="fn-name">{fn.name}</span>
                    <span className="fn-lines">L{fn.startLine}-{fn.endLine}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {node.exports?.length > 0 && (
            <div className="panel-section">
              <h4><Package size={12} /> Exports</h4>
              <ul className="export-list">
                {node.exports.map((exp, i) => (
                  <li key={i} className="selectable-code" onClick={() => handleOpenCode(`Export: ${exp.name}`, exp.startLine, exp.endLine)}>
                    <span className={`export-type ${exp.type}`}>{exp.type}</span>
                    <span className="export-name">{exp.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {node.classes?.length > 0 && (
            <div className="panel-section">
              <h4><Code size={12} /> Classes</h4>
              <ul className="export-list">
                {node.classes.map((cls, i) => (
                  <li key={i} className="selectable-code" onClick={() => handleOpenCode(`Class: ${cls.name}`, cls.startLine, cls.endLine)}>
                    <span className="export-type named">class</span>
                    <span className="export-name">{cls.name}</span>
                    <span className="fn-lines">L{cls.startLine}-{cls.endLine}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="panel-section impact-section">
            <h4><Zap size={12} /> Change Impact</h4>
            <button
              className="impact-btn"
              onClick={() => fetchImpact(selectedNodeId)}
              disabled={isImpactLoading}
            >
              {isImpactLoading ? 'Analyzing...' : 'Analyze Impact'}
            </button>

            {impactData && (
              <div className="impact-results">
                <p className="impact-summary">{impactData.summary}</p>

                {impactData.critical.length > 0 && (
                  <div className="impact-group critical">
                    <XCircle size={12} /> <strong>Critical ({impactData.critical.length})</strong>
                    <ul>{impactData.critical.map((id, i) => (
                      <li key={i}>{id.split('/').pop()}</li>
                    ))}</ul>
                  </div>
                )}

                {impactData.warning.length > 0 && (
                  <div className="impact-group warning">
                    <AlertTriangle size={12} /> <strong>Warning ({impactData.warning.length})</strong>
                    <ul>{impactData.warning.map((id, i) => (
                      <li key={i}>{id.split('/').pop()}</li>
                    ))}</ul>
                  </div>
                )}

                {impactData.safe.length > 0 && (
                  <div className="impact-group safe">
                    <CheckCircle size={12} /> <strong>Safe ({impactData.safe.length})</strong>
                    <ul>{impactData.safe.map((id, i) => (
                      <li key={i}>{id.split('/').pop()}</li>
                    ))}</ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="loading-node">Loading...</div>
      )}
    </div>
  );
}
