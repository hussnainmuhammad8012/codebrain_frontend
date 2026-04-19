import React, { useRef, useEffect } from 'react';
import { X, Code } from 'lucide-react';
import useAppStore from '../../store/appStore';
import './CodeViewModal.css';

export default function CodeViewModal() {
  const { codeModalData, setCodeModalData } = useAppStore();
  const codeRef = useRef(null);

  useEffect(() => {
    // Scroll to the highlighted line if provided
    if (codeModalData?.startLine && codeRef.current) {
      setTimeout(() => {
        const lineElements = codeRef.current.querySelectorAll('.code-line');
        if (lineElements[codeModalData.startLine - 1]) {
          lineElements[codeModalData.startLine - 1].scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }
      }, 100);
    }
  }, [codeModalData]);

  if (!codeModalData || !codeModalData.content) {
    return null;
  }

  const { title, content, startLine, endLine } = codeModalData;
  const lines = content.split('\n');

  return (
    <div className="code-modal-overlay" onClick={() => setCodeModalData(null)}>
      <div className="code-modal-content" onClick={e => e.stopPropagation()}>
        <div className="code-modal-header">
          <h3><Code size={16} /> {title}</h3>
          <button className="code-modal-close" onClick={() => setCodeModalData(null)}>
            <X size={16} />
          </button>
        </div>
        <div className="code-modal-body">
          <pre className="code-viewer" ref={codeRef}>
            <code>
              {lines.map((line, i) => {
                const lineNum = i + 1;
                const isHighlighted = startLine && lineNum >= startLine && (!endLine || lineNum <= endLine);
                return (
                  <div key={i} className={`code-line ${isHighlighted ? 'highlighted' : ''}`}>
                    <span className="line-number">{lineNum}</span>
                    <span className="line-content">{line}</span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
