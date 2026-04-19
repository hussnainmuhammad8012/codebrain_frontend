import './App.css';
import Toolbar from './components/Toolbar/Toolbar';
import GraphCanvas from './components/GraphCanvas/GraphCanvas';
import NodePanel from './components/NodePanel/NodePanel';
import ChatPanel from './components/ChatPanel/ChatPanel';
import LoadProject from './components/LoadProject/LoadProject';
import useAppStore from './store/appStore';
import { useWebSocket } from './hooks/useWebSocket';

export default function App() {
  const { projectLoaded } = useAppStore();
  useWebSocket();

  if (!projectLoaded) {
    return <LoadProject />;
  }

  return (
    <div className="app">
      <Toolbar />
      <div className="main-area">
        <div className="canvas-and-chat">
          <GraphCanvas />
          <ChatPanel />
        </div>
        <NodePanel />
      </div>
    </div>
  );
}
