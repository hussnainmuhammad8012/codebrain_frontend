import { useEffect, useRef } from 'react';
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

  const { nodes, edges, selectedNodeId, impactData, layoutName, searchResults, searchQuery } = useAppStore();
  const { selectNodeAndFetch, fetchImpact } = useGraph();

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
    });

    cyRef.current.on('tap', (evt) => {
      if (evt.target === cyRef.current) {
        useAppStore.getState().selectNode(null);
        clearImpactClasses();
      }
    });

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!cyRef.current || !nodes.length) return;

    const cy = cyRef.current;

    const cyNodes = nodes.map(node => ({
      data: {
        id: node.id,
        label: node.label,
        centrality: node.centrality || 0,
        language: node.language,
        isOrphan: node.isOrphan,
        group: node.group,
        domain: node.domain || 'core',
        bridgeScore: node.bridgeScore || 0,
      },
    }));

    const cyEdges = edges.map(edge => ({
      data: {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
      },
    }));

    cy.elements().remove();
    cy.add([...cyNodes, ...cyEdges]);

    runLayout(cy, layoutName);
  }, [nodes, edges]);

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
      <div ref={containerRef} className="graph-canvas" />
    </div>
  );
}
