import { useEffect, useRef } from 'react';
import useAppStore from '../store/appStore';

const WS_URL = `ws://localhost:3001`;

export function useWebSocket() {
  const wsRef = useRef(null);
  const { setWsConnected, handleFileUpdated, handleFileRemoved } = useAppStore();

  useEffect(() => {
    function connect() {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        console.log('WebSocket connected');
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'FILE_UPDATED') {
            handleFileUpdated(msg.nodeId, msg.node);
          } else if (msg.type === 'FILE_REMOVED') {
            handleFileRemoved(msg.nodeId);
          }
        } catch (e) {
          console.error('WS message parse error:', e);
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        setTimeout(connect, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, []);
}
