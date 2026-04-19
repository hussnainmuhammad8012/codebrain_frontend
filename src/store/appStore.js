import { create } from 'zustand';

const useAppStore = create((set, get) => ({
  projectLoaded: false,
  projectId: null,
  projectPath: '',
  projectName: '',
  sourceType: 'local',
  isLoading: false,
  loadError: null,

  nodes: [],
  edges: [],
  stats: null,
  metadata: null,
  techStack: {},

  selectedNodeId: null,
  selectedNodeData: null,
  impactData: null,
  isImpactLoading: false,

  searchQuery: '',
  searchResults: [],

  chatMessages: [],
  isChatLoading: false,

  layoutName: 'cose',

  wsConnected: false,

  // AI Gateway
  gatewayStatus: null,
  lastProviderUsed: null,

  // Sessions
  activeSession: null,
  sessionHistory: [],

  // Architecture Decisions
  decisions: [],

  // New UI states
  isCanvasExpanded: false,
  isChatOpen: false,
  codeModalData: null,
  canvasSubMode: 'full', // 'active' or 'full'

  setCanvasExpanded: (val) => set({ isCanvasExpanded: val }),
  setChatOpen: (val) => set({ isChatOpen: val }),
  setCodeModalData: (data) => set({ codeModalData: data }),
  setCanvasSubMode: (mode) => set({ canvasSubMode: mode }),

  setLoading: (val) => set({ isLoading: val }),

  setProjectLoaded: (projectId, projectPath, projectName, sourceType = 'local', status = '', goal = '') => set({
    projectLoaded: true,
    projectId,
    projectPath,
    projectName,
    sourceType,
    status,
    goal,
    isLoading: false,
    loadError: null,
  }),

  setProjectInfo: (status, goal) => set({ status, goal }),

  setGraphData: (nodes, edges, stats, metadata) => set({ nodes, edges, stats, metadata }),

  setTechStack: (techStack) => set({ techStack }),

  selectNode: (nodeId) => set({
    selectedNodeId: nodeId,
    impactData: null,
    selectedNodeData: null,
  }),

  setSelectedNodeData: (data) => set({ selectedNodeData: data }),

  setImpactData: (data) => set({ impactData: data, isImpactLoading: false }),

  setImpactLoading: (val) => set({ isImpactLoading: val }),

  addChatMessage: (message) => set(state => ({
    chatMessages: [...state.chatMessages, message],
  })),

  setChatLoading: (val) => set({ isChatLoading: val }),

  setSearchQuery: (query) => {
    const nodes = get().nodes;
    const results = query
      ? nodes.filter(n =>
          n.relativePath.toLowerCase().includes(query.toLowerCase()) ||
          n.label.toLowerCase().includes(query.toLowerCase()) ||
          (n.domain || '').toLowerCase().includes(query.toLowerCase())
        )
      : [];
    set({ searchQuery: query, searchResults: results });
  },

  setLayoutName: (name) => set({ layoutName: name }),

  setWsConnected: (val) => set({ wsConnected: val }),

  setGatewayStatus: (status) => set({ gatewayStatus: status }),

  setLastProviderUsed: (provider) => set({ lastProviderUsed: provider }),

  setActiveSession: (session) => set({ activeSession: session }),

  setSessionHistory: (history) => set({ sessionHistory: history }),

  setDecisions: (decisions) => set({ decisions }),

  handleFileUpdated: (nodeId, node) => set(state => {
    const nodes = state.nodes.filter(n => n.id !== nodeId);
    if (node) nodes.push(node);
    return { nodes };
  }),

  handleFileRemoved: (nodeId) => set(state => ({
    nodes: state.nodes.filter(n => n.id !== nodeId),
    edges: state.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
    selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
  })),

  setLoadError: (error) => set({ loadError: error, isLoading: false }),
}));

export default useAppStore;
