import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import type { ChatMessage } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatPanelProps {
  onSendMessage?: (message: string) => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ onSendMessage }) => {
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  
  const {
    contexts,
    activeContextId,
    selectedModel,
    addMessage,
    updateContextDirectives,
    addFileToContext,
    removeFileFromContext,
    toggleChatPanel,
  } = useAppStore();
  
  const activeContext = contexts.find((c) => c.id === activeContextId);
  
  useEffect(() => {
    window.electronAPI.onOllamaStreamChunk((chunk) => {
      setStreamingContent((prev) => prev + chunk);
    });
    
    window.electronAPI.onOllamaStreamEnd(() => {
      if (streamingContent && activeContextId) {
        addMessage(activeContextId, {
          role: 'assistant',
          content: streamingContent,
          timestamp: Date.now(),
        });
      }
      setIsStreaming(false);
      setStreamingContent('');
    });
    
    return () => {
      window.electronAPI.removeListeners();
    };
  }, [activeContextId, streamingContent, addMessage]);
  
  const handleSendMessage = async () => {
    if (!input.trim() || !activeContextId || isStreaming) return;
    
    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };
    
    addMessage(activeContextId, userMessage);
    setInput('');
    setIsStreaming(true);
    setStreamingContent('');
    
    if (onSendMessage) {
      onSendMessage(input);
    }
    
    // Build context with files
    const contextFiles = activeContext?.files || [];
    let contextContent = '';
    
    if (contextFiles.length > 0) {
      const contextResult = await window.electronAPI.buildContext({
        filePaths: contextFiles,
        maxTokens: 4000,
      });
      
      if (contextResult.success && contextResult.context) {
        contextContent = contextResult.context
          .map((f) => `File: ${f.path}\n\`\`\`\n${f.content}\n\`\`\``)
          .join('\n\n');
      }
    }
    
    // Prepare messages for Ollama
    const messages = [
      ...(activeContext?.messages.filter((m) => m.role !== 'system') || []),
      {
        role: 'user' as const,
        content: contextContent
          ? `${contextContent}\n\nUser request: ${input}`
          : input,
      },
    ];
    
    try {
      await window.electronAPI.ollamaStream(messages, selectedModel);
    } catch (error) {
      setIsStreaming(false);
      setStreamingContent('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  const handleAddDirective = () => {
    const directive = prompt('Enter directive for AI agent:');
    if (directive && activeContext) {
      updateContextDirectives(activeContext.id, [
        ...activeContext.directives,
        directive,
      ]);
    }
  };
  
  const handleRemoveDirective = (index: number) => {
    if (activeContext) {
      const newDirectives = activeContext.directives.filter((_, i) => i !== index);
      updateContextDirectives(activeContext.id, newDirectives);
    }
  };
  
  const handleAddFile = async () => {
    const result = await window.electronAPI.openFileDialog({
      properties: ['openFile', 'multiSelections'],
    });
    
    if (!result.canceled && result.filePaths && activeContext) {
      result.filePaths.forEach((path: string) => {
        addFileToContext(activeContext.id, path);
      });
    }
  };
  
  if (!activeContext) {
    return (
      <div className="chat-panel-empty">
        <h3>No Active Context</h3>
        <p>Create a new chat context to start coding with AI assistance.</p>
      </div>
    );
  }
  
  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-title">
          <h3>{activeContext.name}</h3>
          <span className="model-badge">{selectedModel}</span>
        </div>
        <button onClick={toggleChatPanel} className="close-btn">×</button>
      </div>
      
      <div className="directives-section">
        <div className="directives-header">
          <h4>Directives</h4>
          <button onClick={handleAddDirective} className="add-btn">+</button>
        </div>
        <div className="directives-list">
          {activeContext.directives.map((directive, index) => (
            <div key={index} className="directive-tag">
              <span>{directive}</span>
              <button onClick={() => handleRemoveDirective(index)}>×</button>
            </div>
          ))}
        </div>
        <div className="context-files">
          <h4>Context Files ({activeContext.files.length})</h4>
          <button onClick={handleAddFile}>Add Files</button>
          <div className="files-list">
            {activeContext.files.map((file, index) => (
              <div key={index} className="file-tag">
                <span>{file.split('/').pop()}</span>
                <button onClick={() => removeFileFromContext(activeContext.id, file)}>×</button>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="chat-messages">
        {activeContext.messages
          .filter((m) => m.role !== 'system')
          .map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              <div className="message-content">
                {message.role === 'assistant' ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                ) : (
                  <p>{message.content}</p>
                )}
              </div>
            </div>
          ))}
        
        {isStreaming && (
          <div className="message assistant streaming">
            <div className="message-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {streamingContent}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
      
      <div className="chat-input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask the AI agent... (Shift+Enter for new line)"
          disabled={isStreaming}
          rows={3}
        />
        <button
          onClick={handleSendMessage}
          disabled={!input.trim() || isStreaming}
          className="send-btn"
        >
          Send
        </button>
      </div>
    </div>
  );
};
