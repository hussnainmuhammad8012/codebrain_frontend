import { useCallback } from 'react';
import useAppStore from '../store/appStore';

export function useChat() {
  const { addChatMessage, setChatLoading, chatMessages, setLastProviderUsed } = useAppStore();

  const sendMessage = useCallback(async (text, mode = 'file') => {
    const userMessage = { role: 'user', content: text, timestamp: Date.now() };
    addChatMessage(userMessage);
    setChatLoading(true);

    try {
      const { selectedNodeId, canvasSubMode, activePerspective, focusedProject } = useAppStore.getState();
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatMessages.slice(-10),
          activeFileId: selectedNodeId,
          mode: mode,
          canvasSubMode: canvasSubMode,
          perspectiveId: activePerspective,
          focusedProject: focusedProject,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chat failed');

      if (data.providerUsed) setLastProviderUsed(data.providerUsed);

      addChatMessage({
        role: 'assistant',
        content: data.response,
        timestamp: Date.now(),
        providerUsed: data.providerUsed,
        modelUsed: data.modelUsed,
      });
    } catch (e) {
      addChatMessage({
        role: 'assistant',
        content: `Error: ${e.message}`,
        timestamp: Date.now(),
      });
    } finally {
      setChatLoading(false);
    }
  }, [chatMessages]);

  return { sendMessage };
}
