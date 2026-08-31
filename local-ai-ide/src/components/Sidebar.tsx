import React, { useState } from 'react';
import { useAppStore } from '../store/appStore';

export const Sidebar: React.FC = () => {
  const {
    contexts,
    activeContextId,
    setActiveContext,
    createContext,
    deleteContext,
    fileTree,
    projectRoot,
    openFile,
    sidebarVisible,
    toggleSidebar,
    availableModels,
    selectedModel,
    setSelectedModel,
  } = useAppStore();
  
  const [newContextName, setNewContextName] = useState('');
  const [showNewContext, setShowNewContext] = useState(false);
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set());
  
  const handleCreateContext = () => {
    if (!newContextName.trim()) return;
    
    createContext(newContextName, ['Be helpful and concise'], selectedModel);
    setNewContextName('');
    setShowNewContext(false);
  };
  
  const toggleDir = (path: string) => {
    const newExpanded = new Set(expandedDirs);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedDirs(newExpanded);
  };
  
  const handleFileClick = async (filePath: string, isDirectory: boolean) => {
    if (isDirectory) {
      toggleDir(filePath);
    } else {
      const result = await window.electronAPI.readFile(filePath);
      if (result.success && result.content) {
        openFile(filePath, result.content);
      }
    }
  };
  
  const renderFileTree = (nodes: any[], level = 0) => {
    return nodes.map((node) => (
      <div key={node.path} style={{ paddingLeft: `${level * 16}px` }}>
        <div
          className={`file-tree-item ${node.isDirectory ? 'directory' : 'file'}`}
          onClick={() => handleFileClick(node.path, node.isDirectory)}
        >
          <span className="icon">{node.isDirectory ? '📁' : '📄'}</span>
          <span className="name">{node.name}</span>
        </div>
        {node.isDirectory && expandedDirs.has(node.path) && (
          <div className="children">
            {/* Children would be loaded here */}
          </div>
        )}
      </div>
    ));
  };
  
  if (!sidebarVisible) {
    return (
      <button className="sidebar-toggle" onClick={toggleSidebar}>
        ☰
      </button>
    );
  }
  
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Local AI IDE</h2>
        <button onClick={toggleSidebar} className="close-sidebar">×</button>
      </div>
      
      <div className="sidebar-section">
        <div className="section-header">
          <h3>AI Models</h3>
        </div>
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="model-select"
        >
          {availableModels.length === 0 ? (
            <option value="codellama">Install Ollama models first</option>
          ) : (
            availableModels.map((model) => (
              <option key={model.name} value={model.name}>
                {model.name}
              </option>
            ))
          )}
        </select>
        <p className="ollama-hint">
          Make sure Ollama is running on localhost:11434
        </p>
      </div>
      
      <div className="sidebar-section">
        <div className="section-header">
          <h3>Chat Contexts</h3>
          <button onClick={() => setShowNewContext(!showNewContext)} className="add-btn">
            +
          </button>
        </div>
        
        {showNewContext && (
          <div className="new-context-form">
            <input
              type="text"
              value={newContextName}
              onChange={(e) => setNewContextName(e.target.value)}
              placeholder="Context name..."
              autoFocus
            />
            <div className="form-actions">
              <button onClick={handleCreateContext} className="primary-btn">
                Create
              </button>
              <button onClick={() => setShowNewContext(false)} className="cancel-btn">
                Cancel
              </button>
            </div>
          </div>
        )}
        
        <div className="contexts-list">
          {contexts.map((context) => (
            <div
              key={context.id}
              className={`context-item ${context.id === activeContextId ? 'active' : ''}`}
              onClick={() => setActiveContext(context.id)}
            >
              <span className="context-name">{context.name}</span>
              <button
                className="delete-context"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteContext(context.id);
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
      
      <div className="sidebar-section">
        <div className="section-header">
          <h3>Explorer</h3>
        </div>
        
        {!projectRoot ? (
          <p className="no-project">No folder opened</p>
        ) : (
          <div className="file-tree">
            <div className="project-root">
              <span className="icon">📂</span>
              <span className="name">{projectRoot.split('/').pop()}</span>
            </div>
            {renderFileTree(fileTree)}
          </div>
        )}
      </div>
      
      <div className="sidebar-footer">
        <p>v1.0.0 - Local AI IDE</p>
        <p>Powered by Ollama</p>
      </div>
    </div>
  );
};
