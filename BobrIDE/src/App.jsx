import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import ChatPanel from './components/ChatPanel';
import TopBar from './components/TopBar';
import './App.css';

function App() {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [chatPanelVisible, setChatPanelVisible] = useState(true);
  const [selectedModel, setSelectedModel] = useState('');
  const [models, setModels] = useState([]);

  useEffect(() => {
    loadModels();
    
    // Load saved state from localStorage
    const savedChats = localStorage.getItem('void-ide-chats');
    if (savedChats) {
      setChats(JSON.parse(savedChats));
    }
    
    const savedActiveChat = localStorage.getItem('void-ide-active-chat');
    if (savedActiveChat) {
      setActiveChatId(savedActiveChat);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('void-ide-chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (activeChatId) {
      localStorage.setItem('void-ide-active-chat', activeChatId);
    }
  }, [activeChatId]);

  const loadModels = async () => {
    try {
      const result = await window.electronAPI.ollamaListModels();
      if (result.success) {
        setModels(result.models || []);
        if (result.models && result.models.length > 0) {
          setSelectedModel(result.models[0].name);
        }
      }
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const createNewChat = (directive = 'General coding assistant') => {
    const newChat = {
      id: Date.now().toString(),
      name: `Chat ${chats.length + 1}`,
      directive: directive,
      messages: [],
      createdAt: new Date().toISOString()
    };
    setChats([...chats, newChat]);
    setActiveChatId(newChat.id);
    return newChat;
  };

  const deleteChat = (chatId) => {
    const updatedChats = chats.filter(chat => chat.id !== chatId);
    setChats(updatedChats);
    if (activeChatId === chatId) {
      setActiveChatId(updatedChats.length > 0 ? updatedChats[0].id : null);
    }
  };

  const updateChatMessages = (chatId, messages) => {
    setChats(chats.map(chat => 
      chat.id === chatId ? { ...chat, messages } : chat
    ));
  };

  const updateChatDirective = (chatId, directive) => {
    setChats(chats.map(chat => 
      chat.id === chatId ? { ...chat, directive } : chat
    ));
  };

  const renameChat = (chatId, name) => {
    setChats(chats.map(chat => 
      chat.id === chatId ? { ...chat, name } : chat
    ));
  };

  const activeChat = chats.find(chat => chat.id === activeChatId);

  return (
    <div className="app">
      <TopBar 
        sidebarVisible={sidebarVisible}
        setSidebarVisible={setSidebarVisible}
        chatPanelVisible={chatPanelVisible}
        setChatPanelVisible={setChatPanelVisible}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        models={models}
        loadModels={loadModels}
      />
      <div className="main-content">
        {sidebarVisible && (
          <Sidebar 
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onCreateChat={createNewChat}
            onDeleteChat={deleteChat}
            onRenameChat={renameChat}
            currentFile={currentFile}
          />
        )}
        <Editor 
          currentFile={currentFile}
          setCurrentFile={setCurrentFile}
          activeChat={activeChat}
        />
        {chatPanelVisible && activeChat && (
          <ChatPanel 
            chat={activeChat}
            onUpdateMessages={updateChatMessages}
            onUpdateDirective={updateChatDirective}
            selectedModel={selectedModel}
            availableModels={models.map(m => m.name)}
            onModelChange={setSelectedModel}
          />
        )}
      </div>
    </div>
  );
}

export default App;
