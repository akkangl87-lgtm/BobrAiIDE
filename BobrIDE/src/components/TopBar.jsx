import React from 'react';
import './TopBar.css';

function TopBar({ 
  sidebarVisible, 
  setSidebarVisible, 
  chatPanelVisible, 
  setChatPanelVisible,
  selectedModel,
  setSelectedModel,
  models,
  loadModels
}) {
  return (
    <div className="top-bar">
      <div className="top-bar-left">
        <button 
          className="icon-button" 
          onClick={() => setSidebarVisible(!sidebarVisible)}
          title="Toggle Sidebar (Ctrl+B)"
        >
          ☰
        </button>
        <span className="app-title">🦫 BobrIDE - Local AI Code Editor</span>
      </div>
      
      <div className="top-bar-center">
        <span className="model-label">Model:</span>
        <select 
          value={selectedModel} 
          onChange={(e) => setSelectedModel(e.target.value)}
          onClick={loadModels}
          className="model-selector"
          title="Select AI Model"
        >
          {models.length === 0 ? (
            <option value="">No models found</option>
          ) : (
            models.map(model => (
              <option key={model.name} value={model.name}>
                {model.name}
              </option>
            ))
          )}
        </select>
        <button onClick={loadModels} className="refresh-models" title="Refresh Models">
          ↻
        </button>
      </div>
      
      <div className="top-bar-right">
        <button 
          className="icon-button" 
          onClick={() => setChatPanelVisible(!chatPanelVisible)}
          title="Toggle Chat Panel"
        >
          💬
        </button>
      </div>
    </div>
  );
}

export default TopBar;
