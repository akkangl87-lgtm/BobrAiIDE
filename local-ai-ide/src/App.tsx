import { Sidebar } from './components/Sidebar';
import { CodeEditor } from './components/CodeEditor';
import { ChatPanel } from './components/ChatPanel';
import { useAppStore } from './store/appStore';
import './App.css';

function App() {
  const { chatPanelVisible, error, setError } = useAppStore();
  
  const handleSendMessage = async (message: string) => {
    // Handle AI agent actions based on message content
    if (message.startsWith('/edit') || message.includes('edit this file')) {
      // AI will suggest edits through chat
    } else if (message.startsWith('/run') || message.includes('run this code')) {
      // Execute code functionality
    }
  };
  
  return (
    <div className="app-container">
      <Sidebar />
      
      <main className="main-content">
        <CodeEditor />
        
        {chatPanelVisible && (
          <aside className="chat-sidebar">
            <ChatPanel onSendMessage={handleSendMessage} />
          </aside>
        )}
      </main>
      
      {error && (
        <div className="error-toast">
          <span>{error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}
    </div>
  );
}

export default App;
