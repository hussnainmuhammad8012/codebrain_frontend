import { useCallback } from 'react';
import useAppStore from '../store/appStore';

export function useGraph() {
  const {
    setLoading, setProjectLoaded, setGraphData, setLoadError,
    setSelectedNodeData, setImpactData, setImpactLoading, selectNode,
    projectId, setProjectInfo, setTechStack, setGatewayStatus,
    setActiveSession, setSessionHistory, setDecisions,
    setPerspectiveList, setPerspectiveData, setPerspectiveLoading, setActivePerspective,
  } = useAppStore();

  const updateProjectInfo = useCallback(async (status, goal) => {
    if (!projectId) return;
    try {
      const res = await fetch(`/api/project/${projectId}/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, goal }),
      });
      if (!res.ok) throw new Error('Failed to update project info');
      setProjectInfo(status, goal);
    } catch (e) {
      console.error('Update project info error:', e);
    }
  }, [projectId]);

  const downloadBrain = useCallback(async () => {
    if (!projectId) return;
    try {
      const res = await fetch(`/api/project/${projectId}/export`);
      if (!res.ok) throw new Error('Failed to export brain');
      const data = await res.json();

      // Download JSON version
      const jsonBlob = new Blob([JSON.stringify(data.json, null, 2)], { type: 'application/json' });
      const jsonUrl = URL.createObjectURL(jsonBlob);
      const aJson = document.createElement('a');
      aJson.href = jsonUrl;
      aJson.download = `brain-${data.json.projectName}.json`;
      aJson.click();

      // Download Markdown version
      const mdBlob = new Blob([data.markdown], { type: 'text/markdown' });
      const mdUrl = URL.createObjectURL(mdBlob);
      const aMd = document.createElement('a');
      aMd.href = mdUrl;
      aMd.download = `brain-${data.json.projectName}.md`;
      aMd.click();

      URL.revokeObjectURL(jsonUrl);
      URL.revokeObjectURL(mdUrl);
    } catch (e) {
      console.error('Download brain error:', e);
    }
  }, [projectId]);

  const fetchGraph = useCallback(async () => {
    try {
      const res = await fetch('/api/graph');
      if (!res.ok) return;
      const data = await res.json();
      setGraphData(data.nodes, data.edges, data.stats, data.metadata);
    } catch (e) {
      console.error('Fetch graph error:', e);
    }
  }, [setGraphData]);

  const loadProject = useCallback(async (projectPathInput) => {
    setLoading(true);
    setLoadError(null);
    try {
      const paths = projectPathInput.split(',').map(p => p.trim()).filter(Boolean);
      
      const res = await fetch('/api/project/load', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectPaths: paths }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load project');

      setProjectLoaded(data.projectId, data.projectPath, data.projectName, data.sourceType, data.status, data.goal, data.portals);
      if (data.techStack) setTechStack(data.techStack);
      await fetchGraph();
    } catch (e) {
      setLoadError(e.message);
    }
  }, [fetchGraph, setProjectLoaded, setLoading, setLoadError]);

  const loadFromGithub = useCallback(async (githubUrl) => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/project/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ githubUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to clone repository');

      setProjectLoaded(data.projectId, data.projectPath, data.projectName, data.sourceType, data.status, data.goal, [data.projectName]);
      if (data.techStack) setTechStack(data.techStack);
      await fetchGraph();
    } catch (e) {
      setLoadError(e.message);
    }
  }, [fetchGraph, setProjectLoaded, setLoading, setLoadError]);

  const uploadProject = useCallback(async (formData) => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/project/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload project');

      setProjectLoaded(data.projectId, data.projectPath, data.projectName, data.sourceType, data.status, data.goal, [data.projectName]);
      if (data.techStack) setTechStack(data.techStack);
      await fetchGraph();
    } catch (e) {
      setLoadError(e.message);
    }
  }, [fetchGraph, setProjectLoaded, setLoading, setLoadError]);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/project/status');
      if (!res.ok) return;
      const data = await res.json();
      if (data.loaded) {
        setProjectLoaded(data.projectId, data.projectPath, data.projectName, data.sourceType, data.status, data.goal, data.portals);
        if (data.techStack) setTechStack(data.techStack);
        await fetchGraph();
      }
    } catch (e) {
      console.error('Fetch status error:', e);
    }
  }, [fetchGraph, setProjectLoaded]);

  const selectNodeAndFetch = useCallback(async (nodeId) => {
    selectNode(nodeId);
    try {
      const res = await fetch(`/api/graph/node/${encodeURIComponent(nodeId)}`);
      if (!res.ok) return;
      const data = await res.json();
      setSelectedNodeData(data);
    } catch (e) {
      console.error('Fetch node error:', e);
    }
  }, []);

  const fetchImpact = useCallback(async (nodeId) => {
    setImpactLoading(true);
    try {
      const res = await fetch(`/api/analysis/impact/${encodeURIComponent(nodeId)}`);
      if (!res.ok) return;
      const data = await res.json();
      setImpactData(data);
    } catch (e) {
      console.error('Impact error:', e);
      setImpactLoading(false);
    }
  }, []);

  const fetchGatewayStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/gateway/status');
      if (!res.ok) return;
      const data = await res.json();
      setGatewayStatus(data);
    } catch (e) {
      console.error('Gateway status error:', e);
    }
  }, []);

  const resetGateway = useCallback(async () => {
    try {
      await fetch('/api/gateway/reset', { method: 'POST' });
      await fetchGatewayStatus();
    } catch (e) {
      console.error('Gateway reset error:', e);
    }
  }, [fetchGatewayStatus]);

  // Session memory
  const createSession = useCallback(async (data) => {
    try {
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (res.ok) await fetchActiveSessions();
      return result;
    } catch (e) {
      console.error('Create session error:', e);
    }
  }, []);

  const fetchActiveSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/session/active');
      if (!res.ok) return;
      const data = await res.json();
      setActiveSession(data.sessions[0] || null);
    } catch (e) {
      console.error('Fetch sessions error:', e);
    }
  }, []);

  const fetchSessionHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/session/history');
      if (!res.ok) return;
      const data = await res.json();
      setSessionHistory(data.sessions);
    } catch (e) {
      console.error('Fetch session history error:', e);
    }
  }, []);

  // Architecture decisions
  const addDecision = useCallback(async (data) => {
    try {
      const res = await fetch('/api/decisions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) await fetchDecisions();
    } catch (e) {
      console.error('Add decision error:', e);
    }
  }, []);

  const fetchDecisions = useCallback(async () => {
    try {
      const res = await fetch('/api/decisions');
      if (!res.ok) return;
      const data = await res.json();
      setDecisions(data.decisions);
    } catch (e) {
      console.error('Fetch decisions error:', e);
    }
  }, []);

  const removeDecision = useCallback(async (id) => {
    try {
      await fetch(`/api/decisions/${id}`, { method: 'DELETE' });
      await fetchDecisions();
    } catch (e) {
      console.error('Remove decision error:', e);
    }
  }, [fetchDecisions]);

  const fetchPerspectives = useCallback(async () => {
    try {
      const res = await fetch('/api/perspectives');
      if (!res.ok) return;
      const data = await res.json();
      setPerspectiveList(data.perspectives || []);
    } catch (e) {
      console.error('Fetch perspectives error:', e);
    }
  }, [setPerspectiveList]);

  const fetchPerspectiveData = useCallback(async (perspectiveId) => {
    setPerspectiveLoading(true);
    setActivePerspective(perspectiveId);
    try {
      const res = await fetch(`/api/perspectives/${perspectiveId}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to load perspective');
      }
      const data = await res.json();
      setPerspectiveData(data);
      // Also update main graph data so canvas renders the perspective nodes/edges
      setGraphData(data.nodes, data.edges, data.stats, data.metadata);
    } catch (e) {
      console.error('Fetch perspective data error:', e);
      setPerspectiveData(null);
    }
  }, [setPerspectiveLoading, setActivePerspective, setPerspectiveData, setGraphData]);

  return {
    loadProject, loadFromGithub, uploadProject,
    fetchGraph, selectNodeAndFetch, fetchImpact,
    updateProjectInfo, downloadBrain, fetchStatus,
    fetchGatewayStatus, resetGateway,
    createSession, fetchActiveSessions, fetchSessionHistory,
    addDecision, fetchDecisions, removeDecision,
    fetchPerspectives, fetchPerspectiveData,
  };
}
