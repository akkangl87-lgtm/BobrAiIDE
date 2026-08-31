import React, { useState } from 'react';
import './Sidebar.css';

function Sidebar({ 
  chats, 
  activeChatId, 
  onSelectChat, 
  onCreateChat, 
  onDeleteChat,
  onRenameChat,
  currentFile 
}) {
  const [editingChatId, setEditingChatId] = useState(null);
  const [editName, setEditName] = useState('');

  const startRename = (chat) => {
    setEditingChatId(chat.id);
    setEditName(chat.name);
  };

  const saveRename = (chatId) => {
    if (editName.trim()) {
      onRenameChat(chatId, editName.trim());
    }
    setEditingChatId(null);
    setEditName('');
  };

  const cancelRename = () => {
    setEditingChatId(null);
    setEditName('');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-section">
        <div className="section-header">
          <span className="section-title">💬 Chats</span>
          <button 
            className="add-button" 
            onClick={() => onCreateChat()}
            title="New Chat"
          >
            +
          </button>
        </div>
        <div className="chat-list">
          {chats.map(chat => (
            <div 
              key={chat.id} 
              className={`chat-item ${activeChatId === chat.id ? 'active' : ''}`}
              onClick={() => onSelectChat(chat.id)}
            >
              {editingChatId === chat.id ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={() => saveRename(chat.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveRename(chat.id);
                    if (e.key === 'Escape') cancelRename();
                  }}
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                  className="chat-edit-input"
                />
              ) : (
                <>
                  <span className="chat-name">{chat.name}</span>
                  <div className="chat-actions">
                    <button 
                      className="action-btn rename-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        startRename(chat);
                      }}
                      title="Rename"
                    >
                      ✏️
                    </button>
                    <button 
                      className="action-btn delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </>
              )}
              {chat.directive && (
                <div className="chat-directive-preview">⚙️ {chat.directive}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="section-header">
          <span className="section-title">📁 Explorer</span>
        </div>
        <div className="file-info">
          {currentFile ? (
            <div className="current-file">
              <span className="file-icon">📄</span>
              <span className="file-name">{currentFile.name}</span>
            </div>
          ) : (
            <div className="no-file">No file open</div>
          )}
        </div>
      </div>
      
      <div className="sidebar-section">
        <div className="section-header">
          <span className="section-title">⌨️ Hotkeys</span>
        </div>
        <div className="hotkeys-list">
          <div className="hotkey-item"><kbd>Ctrl+S</kbd> Save</div>
          <div className="hotkey-item"><kbd>Ctrl+C</kbd> Copy</div>
          <div className="hotkey-item"><kbd>Ctrl+V</kbd> Paste</div>
          <div className="hotkey-item"><kbd>Ctrl+A</kbd> Select All</div>
          <div className="hotkey-item"><kbd>Ctrl+F</kbd> Find</div>
          <div className="hotkey-item"><kbd>Ctrl+H</kbd> Replace</div>
          <div className="hotkey-item"><kbd>Ctrl+Z</kbd> Undo</div>
          <div className="hotkey-item"><kbd>Ctrl+Y</kbd> Redo</div>
          <div className="hotkey-item"><kbd>Ctrl+/</kbd> Comment</div>
          <div className="hotkey-item"><kbd>Ctrl+G</kbd> Go to Line</div>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
