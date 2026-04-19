import './App.css';
import Toolbar from './components/Toolbar/Toolbar';
import GraphCanvas from './components/GraphCanvas/GraphCanvas';
import NodePanel from './components/NodePanel/NodePanel';
import ChatPanel from './components/ChatPanel/ChatPanel';
import LoadProject from './components/LoadProject/LoadProject';
import CodeViewModal from './components/CodeViewModal/CodeViewModal';
import PerspectiveBar from './components/PerspectiveBar/PerspectiveBar';
import useAppStore from './store/appStore';
import { useWebSocket } from './hooks/useWebSocket';

export default function App() {
  const { projectLoaded, isCanvasExpanded, isChatOpen, codeModalData } = useAppStore();
  useWebSocket();

  if (!projectLoaded) {
    return <LoadProject />;
  }

  return (
    <div className="app">
      <Toolbar />
      <PerspectiveBar />
      <div className="main-area">
        <div className={`canvas-and-chat ${isCanvasExpanded ? 'expanded' : ''}`}>
          <GraphCanvas />
          {isChatOpen && <ChatPanel />}
        </div>
        {!isCanvasExpanded && <NodePanel />}
      </div>
      {codeModalData && <CodeViewModal />}
    </div>
  );
}

