export const cytoscapeStylesheet = [
  {
    selector: 'node',
    style: {
      'background-color': '#0a192f',
      'border-color': '#00d4ff',
      'border-width': 2,
      'label': 'data(label)',
      'color': '#8892b0',
      'font-size': '11px',
      'font-family': 'JetBrains Mono, monospace',
      'text-valign': 'bottom',
      'text-halign': 'center',
      'text-margin-y': 6,
      'width': 'mapData(centrality, 0, 100, 28, 110)',
      'height': 'mapData(centrality, 0, 100, 28, 110)',
      'shape': 'ellipse',
      'min-zoomed-font-size': 8,
      'text-outline-color': '#0a192f',
      'text-outline-width': 2,
      'transition-property': 'background-color, border-color, width, height, opacity',
      'transition-duration': '0.3s',
      'overlay-opacity': 0,
    },
  },
  // === Language-specific styles ===
  {
    selector: 'node[language = "javascript"]',
    style: { 'background-color': '#112240', 'border-color': '#f7df1e', 'shadow-blur': 12, 'shadow-color': '#f7df1e', 'shadow-opacity': 0.25 },
  },
  {
    selector: 'node[language = "typescript"]',
    style: { 'background-color': '#112240', 'border-color': '#3178c6', 'shadow-blur': 12, 'shadow-color': '#3178c6', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "python"]',
    style: { 'background-color': '#112240', 'border-color': '#3776ab', 'shadow-blur': 12, 'shadow-color': '#3776ab', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "java"]',
    style: { 'background-color': '#1a1208', 'border-color': '#e76f00', 'shadow-blur': 12, 'shadow-color': '#e76f00', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "kotlin"]',
    style: { 'background-color': '#150f24', 'border-color': '#7F52FF', 'shadow-blur': 12, 'shadow-color': '#7F52FF', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "dart"]',
    style: { 'background-color': '#0a1520', 'border-color': '#0175C2', 'shadow-blur': 12, 'shadow-color': '#0175C2', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "go"]',
    style: { 'background-color': '#0a1a20', 'border-color': '#00ADD8', 'shadow-blur': 12, 'shadow-color': '#00ADD8', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "rust"]',
    style: { 'background-color': '#1a1510', 'border-color': '#DEA584', 'shadow-blur': 12, 'shadow-color': '#DEA584', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "cpp"], node[language = "c"]',
    style: { 'background-color': '#0a1530', 'border-color': '#00599C', 'shadow-blur': 12, 'shadow-color': '#00599C', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "php"]',
    style: { 'background-color': '#14122a', 'border-color': '#777BB4', 'shadow-blur': 12, 'shadow-color': '#777BB4', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "ruby"]',
    style: { 'background-color': '#1a0f0f', 'border-color': '#CC342D', 'shadow-blur': 12, 'shadow-color': '#CC342D', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "csharp"]',
    style: { 'background-color': '#0f1a12', 'border-color': '#239120', 'shadow-blur': 12, 'shadow-color': '#239120', 'shadow-opacity': 0.3 },
  },
  {
    selector: 'node[language = "swift"]',
    style: { 'background-color': '#1a1015', 'border-color': '#FA7343', 'shadow-blur': 12, 'shadow-color': '#FA7343', 'shadow-opacity': 0.3 },
  },
  // === Special node types ===
  {
    selector: 'node[?isOrphan]',
    style: {
      'background-color': '#111d33',
      'border-color': '#445566',
      'border-style': 'dashed',
      'opacity': 0.35,
      'color': '#445566',
    },
  },
  {
    // Bridge nodes (high betweenness centrality) — diamond shape
    selector: 'node[bridgeScore > 50]',
    style: {
      'shape': 'diamond',
      'border-width': 3,
    },
  },
  {
    selector: 'node:selected',
    style: {
      'background-color': '#64ffda',
      'border-color': '#fff',
      'border-width': 4,
      'color': '#fff',
      'shadow-blur': 30,
      'shadow-color': '#64ffda',
      'shadow-opacity': 0.9,
      'width': 90,
      'height': 90,
    },
  },
  // === Edge styles ===
  {
    selector: 'edge',
    style: {
      'line-color': '#233554',
      'target-arrow-color': '#233554',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      'width': 2,
      'opacity': 0.45,
      'arrow-scale': 1,
      'transition-property': 'line-color, width, opacity',
      'transition-duration': '0.3s',
      'target-distance-from-node': 4,
    },
  },
  // === Impact analysis styles ===
  {
    selector: 'edge.impact-critical',
    style: {
      'line-color': '#ff3b3b',
      'target-arrow-color': '#ff3b3b',
      'width': 4,
      'opacity': 1,
      'line-style': 'solid',
      'shadow-blur': 15,
      'shadow-color': '#ff3b3b',
      'shadow-opacity': 0.6,
    },
  },
  {
    selector: 'edge.impact-warning',
    style: {
      'line-color': '#ffcc00',
      'target-arrow-color': '#ffcc00',
      'width': 2.5,
      'opacity': 1,
    },
  },
  {
    selector: 'edge.impact-safe',
    style: {
      'line-color': '#33cc66',
      'target-arrow-color': '#33cc66',
      'width': 2,
      'opacity': 0.8,
    },
  },
  {
    selector: 'node.impact-dimmed, edge.impact-dimmed',
    style: { 'opacity': 0.1 },
  },
  {
    selector: 'node.impact-critical',
    style: {
      'background-color': '#660000',
      'border-color': '#ff3333',
      'border-width': 3,
      'shadow-blur': 20,
      'shadow-color': '#ff3333',
      'shadow-opacity': 0.7,
    },
  },
  {
    selector: 'node.impact-warning',
    style: {
      'background-color': '#665500',
      'border-color': '#ffcc00',
      'border-width': 3,
    },
  },
  {
    selector: 'node.impact-safe',
    style: {
      'background-color': '#1a4d2e',
      'border-color': '#33cc66',
      'border-width': 2,
    },
  },
  {
    selector: 'node.highlighted',
    style: {
      'border-color': '#ff9900',
      'border-width': 3,
      'background-color': '#3d2800',
      'shadow-blur': 20,
      'shadow-color': '#ff9900',
      'shadow-opacity': 0.5,
    },
  },
];
