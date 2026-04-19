import { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import dagre from 'cytoscape-dagre';
import useAppStore from '../../store/appStore';
import { useGraph } from '../../hooks/useGraph';
import { cytoscapeStylesheet } from './cytoscapeStyles';
import './GraphCanvas.css';

cytoscape.use(dagre);

export default function GraphCanvas() {
  const containerRef = useRef(null);
  const cyRef = useRef(null);

  const { nodes, edges, selectedNodeId, impactData, layoutName, searchResults, searchQuery, isCanvasExpanded, focusedProject } = useAppStore();
  const { selectNodeAndFetch, fetchImpact } = useGraph();

  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: '' });

  useEffect(() => {
    if (!containerRef.current) return;

    cyRef.current = cytoscape({
      container: containerRef.current,
      elements: [],
      style: cytoscapeStylesheet,
      layout: { name: 'preset' },
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
      minZoom: 0.1,
      maxZoom: 3,
    });

    cyRef.current.on('tap', 'node', (evt) => {
      const nodeId = evt.target.id();
      selectNodeAndFetch(nodeId);
      fetchImpact(nodeId);
      setTooltip({ visible: false, x: 0, y: 0, content: '' });
    });

    cyRef.current.on('tap', (evt) => {
      if (evt.target === cyRef.current) {
        useAppStore.getState().selectNode(null);
        clearImpactClasses();
        setTooltip({ visible: false, x: 0, y: 0, content: '' });
      }
    });

    cyRef.current.on('mouseover', 'edge', (evt) => {
      const edge = evt.target;
      const sourceId = edge.data('source');
      const targetId = edge.data('target');
      const bounding = evt.renderedPosition; // Use rendered position for relative-to-container coordinate
      setTooltip({
        visible: true,
        x: bounding.x + 20,
        y: bounding.y - 10,
        content: `Depends on: ${targetId.split('/').pop()}`,
        source: sourceId.split('/').pop(),
        target: targetId.split('/').pop()
      });
    });

    cyRef.current.on('mouseout', 'edge', () => {
      setTooltip({ visible: false, x: 0, y: 0, content: '' });
    });

    window.downloadGraphImage = (type) => {
      if (cyRef.current) {
        const pngData = type === 'full' 
          ? cyRef.current.png({ full: true, bg: '#0a0f1e' })
          : cyRef.current.png({ full: false, bg: '#0a0f1e' });
          
        const a = document.createElement('a');
        a.href = pngData;
        a.download = `codebrain-graph-${type}-${Date.now()}.png`;
        a.click();
      }
    };

    return () => {
      if (cyRef.current) {
// Replace up to the end line the user provided
        cyRef.current.destroy();
        cyRef.current = null;
      }
      delete window.downloadGraphImage;
    };
  }, []);

  useEffect(() => {
    if (cyRef.current) {
      setTimeout(() => {
        cyRef.current.resize();
        cyRef.current.fit();
      }, 300); // 300ms matches the CSS transition duration
    }
  }, [isCanvasExpanded]);

  useEffect(() => {
    if (!cyRef.current || !nodes.length) return;

    const cy = cyRef.current;

    const cyNodes = nodes
      .filter(node => !focusedProject || node.id.startsWith(focusedProject + '/'))
      .map(node => ({
      data: {
        id: node.id,
        label: node.label,
        centrality: node.centrality || 0,
        language: node.language,
        isOrphan: node.isOrphan,
        group: node.group,
        domain: node.domain || 'core',
        bridgeScore: node.bridgeScore || 0,
        // Perspective-specific fields
        layer: node.layer,
        layerColor: node.layerColor,
        portal: node.portal,
        portalColor: node.portalColor,
        dataRole: node.dataRole,
        dataRoleColor: node.dataRoleColor,
        riskScore: node.riskScore || 0,
        riskColor: node.riskColor,
        dangerScore: node.dangerScore || 0,
        securityRole: node.securityRole,
        stateRole: node.stateRole,
        isCommunicator: node.isCommunicator,
        changeFrequency: node.changeFrequency || 0,
        perspectiveType: node.perspectiveType,
      },
    }));

    const cyEdges = edges
      .filter(edge => {
        if (!focusedProject) return true;
        // In focus mode, both source and target must belong to the portal
        const prefix = focusedProject + '/';
        return edge.source.startsWith(prefix) && edge.target.startsWith(prefix);
      })
      .map(edge => ({
      data: {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
        isViolation: edge.isViolation,
        isCrossPortal: edge.isCrossPortal,
        perspectiveType: edge.perspectiveType,
      },
    }));

    cy.elements().remove();
    cy.add([...cyNodes, ...cyEdges]);

    runLayout(cy, layoutName);
  }, [nodes, edges, focusedProject]);

  useEffect(() => {
    if (!cyRef.current || !nodes.length) return;
    runLayout(cyRef.current, layoutName);
  }, [layoutName]);

  useEffect(() => {
    if (!cyRef.current) return;
    const cy = cyRef.current;

    cy.nodes().removeClass('highlighted');

    if (searchQuery && searchResults.length > 0) {
      const resultIds = new Set(searchResults.map(n => n.id));
      cy.nodes().forEach(node => {
        if (resultIds.has(node.id())) {
          node.addClass('highlighted');
        }
      });
    }
  }, [searchResults, searchQuery]);

  useEffect(() => {
    if (!cyRef.current) return;
    clearImpactClasses();
    if (!impactData) return;

    const cy = cyRef.current;
    const { critical, warning, safe, targetNode } = impactData;

    const allAffected = new Set([targetNode, ...critical, ...warning, ...safe]);

    cy.nodes().forEach(node => {
      if (!allAffected.has(node.id())) {
        node.addClass('impact-dimmed');
      }
    });

    cy.edges().forEach(edge => {
      const src = edge.data('source');
      const tgt = edge.data('target');
      if (!allAffected.has(src) && !allAffected.has(tgt)) {
        edge.addClass('impact-dimmed');
      }
    });

    // Animate impact trail sequentially
    const animateImpact = (nodeIds, className, delay) => {
      nodeIds.forEach((nodeId, index) => {
        setTimeout(() => {
          const node = cy.$(`#${CSS.escape(nodeId)}`);
          node.addClass(className);

          // Highlight edges connecting to target
          cy.edges().filter(e =>
            (e.data('source') === targetNode && e.data('target') === nodeId) ||
            (e.data('source') === nodeId && e.data('target') === targetNode)
          ).addClass(className);
        }, index * 80 + delay);
      });
    };

    animateImpact(critical, 'impact-critical', 0);
    animateImpact(warning, 'impact-warning', critical.length * 80);
    animateImpact(safe, 'impact-safe', (critical.length + warning.length) * 80);

    const targetElem = cy.$(`#${CSS.escape(targetNode)}`);
    if (targetElem.length) {
      cy.animate({ center: { eles: targetElem }, zoom: 1.5 }, { duration: 400 });
    }
  }, [impactData]);

  function clearImpactClasses() {
    if (!cyRef.current) return;
    cyRef.current.elements()
      .removeClass('impact-critical impact-warning impact-safe impact-dimmed');
  }

  function runLayout(cy, name) {
    const layoutConfig = name === 'dagre'
      ? {
          name: 'dagre',
          rankDir: 'LR',
          nodeSep: 60,
          rankSep: 120,
          padding: 40,
          animate: true,
          animationDuration: 500,
        }
      : name === 'cose'
      ? {
          name: 'cose',
          idealEdgeLength: 200,
          nodeOverlap: 80,
          refresh: 20,
          fit: true,
          padding: 80,
          randomize: true,
          componentSpacing: 150,
          nodeRepulsion: 15000,
          edgeElasticity: 150,
          nestingFactor: 8,
          gravity: 50,
          numIter: 1000,
          initialTemp: 200,
          coolingFactor: 0.95,
          minTemp: 1.0,
          animate: true,
          animationDuration: 1000,
        }
      : {
          name: 'circle',
          animate: true,
          animationDuration: 500,
        };

    cy.layout(layoutConfig).run();
  }

  return (
    <div className="graph-canvas-container">
      {tooltip.visible && (
        <div 
          className="edge-hover-tooltip"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <div className="edge-tooltip-header">Relation Path</div>
          <div className="edge-tooltip-body">
            <span className="source-node">{tooltip.source}</span>
            <span className="relation-text">imports</span>
            <span className="target-node">{tooltip.target}</span>
          </div>
          <div className="edge-tooltip-hint">Click a node to view full details</div>
        </div>
      )}
      <div ref={containerRef} className="graph-canvas" />
    </div>
  );
}
