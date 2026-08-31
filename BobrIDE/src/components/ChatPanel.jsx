import React, { useState, useRef, useEffect } from 'react';
import './ChatPanel.css';

function ChatPanel({ chat, onUpdateMessages, onUpdateDirective, selectedModel, availableModels, onModelChange }) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showDirectiveEditor, setShowDirectiveEditor] = useState(false);
  const [directiveValue, setDirectiveValue] = useState(chat.directive || '');
  const [showModelSelector, setShowModelSelector] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat.messages]);

  useEffect(() => {
    setDirectiveValue(chat.directive || '');
  }, [chat.directive]);

  const buildSystemPrompt = (directive) => {
    const basePrompt = `You are an expert AI coding assistant integrated into a local IDE. You have full access to file operations and code editing tools.

Your capabilities include:
- Reading and writing files
- Analyzing code structure
- Suggesting improvements
- Debugging issues
- Writing new code from scratch
- Refactoring existing code
- Explaining complex concepts

Current context:
- You are working locally with Ollama models
- All operations happen on the user's machine
- You can directly modify files through the editor
- You have access to the currently open file content

Important guidelines:
- Always provide clear, actionable code suggestions
- When suggesting changes, explain what you're doing
- If you need to modify code, provide the complete solution
- Be concise but thorough in explanations
- Ask clarifying questions when needed
- Respect the user's coding style and preferences`;

    if (directive && directive !== 'General coding assistant') {
      return `${basePrompt}\n\nSpecial Directive: ${directive}\n\nFollow this directive for all your responses and actions.`;
    }

    return basePrompt;
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading || isStreaming) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...chat.messages, userMessage];
    onUpdateMessages(chat.id, updatedMessages);
    setInput('');
    setIsLoading(true);
    setIsStreaming(true);

    try {
      // Prepare context - include current file if available
      let contextMessage = '';
      const currentContent = window.electronAPI ? 
        await window.electronAPI.analyzeCode('', '') : null;
      
      if (currentContent && currentContent.success) {
        contextMessage = `\n[Context: Working with code analysis data]\n`;
      }

      const systemPrompt = buildSystemPrompt(chat.directive);

      // Start streaming response
      await window.electronAPI.ollamaStream(
        selectedModel,
        [...updatedMessages.map(m => ({ role: m.role, content: m.content }))],
        systemPrompt
      );

      // Create placeholder for assistant message
      const assistantMessageId = (Date.now() + 1).toString();
      const assistantMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        isStreaming: true
      };

      onUpdateMessages(chat.id, [...updatedMessages, assistantMessage]);

      // Listen for streaming chunks
      let accumulatedContent = '';
      const handleChunk = (chunk) => {
        accumulatedContent += chunk;
        onUpdateMessages(chat.id, [
          ...updatedMessages,
          {
            ...assistantMessage,
            content: accumulatedContent,
            isStreaming: true
          }
        ]);
      };

      window.electronAPI.onOllamaStreamChunk(handleChunk);

      // Wait for stream to complete (timeout after 2 minutes)
      await new Promise((resolve) => setTimeout(resolve, 120000));
      
      // Clean up listener
      window.electronAPI.removeAllListeners('ollama-stream-chunk');

      // Update final message
      onUpdateMessages(chat.id, [
        ...updatedMessages,
        {
          ...assistantMessage,
          content: accumulatedContent,
          isStreaming: false
        }
      ]);

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${error.message}. Make sure Ollama is running and the selected model is available.`,
        timestamp: new Date().toISOString(),
        isError: true
      };
      onUpdateMessages(chat.id, [...updatedMessages, errorMessage]);
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  const saveDirective = () => {
    onUpdateDirective(chat.id, directiveValue);
    setShowDirectiveEditor(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
    // Ctrl+C to copy selected text
    if (e.ctrlKey && e.key === 'c') {
      const selection = window.getSelection();
      if (selection.toString()) {
        navigator.clipboard.writeText(selection.toString());
      }
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatContent = (content) => {
    // Simple markdown-like formatting
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const code = part.slice(3, -3);
        const lines = code.split('\n');
        const lang = lines[0] || 'plaintext';
        const codeContent = lines.slice(1).join('\n');
        return (
          <div key={index} className="code-block">
            <div className="code-header">
              <span>{lang}</span>
              <button onClick={() => copyToClipboard(codeContent)} className="copy-btn">
                Copy
              </button>
            </div>
            <pre className="code-content">
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      }
      return <p key={index}>{part}</p>;
    });
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-title-section">
          <h3 className="chat-title">{chat.name}</h3>
          <button 
            className="edit-directive-btn"
            onClick={() => setShowDirectiveEditor(!showDirectiveEditor)}
            title="Edit Directive"
          >
            ⚙️
          </button>
        </div>
        
        {/* Model Selector */}
        <div className="model-selector-container">
          <button 
            className="model-select-btn"
            onClick={() => setShowModelSelector(!showModelSelector)}
            title="Select Model"
          >
            🤖 {selectedModel || 'No model'}
          </button>
          {showModelSelector && (
            <div className="model-dropdown">
              {availableModels.length === 0 ? (
                <div className="no-models">
                  <p>No models found</p>
                  <p className="hint">Make sure Ollama is running and you have pulled some models</p>
                </div>
              ) : (
                availableModels.map(model => (
                  <button
                    key={model}
                    className={`model-option ${selectedModel === model ? 'active' : ''}`}
                    onClick={() => {
                      onModelChange(model);
                      setShowModelSelector(false);
                    }}
                  >
                    {model}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
        
        {showDirectiveEditor && (
          <div className="directive-editor">
            <textarea
              value={directiveValue}
              onChange={(e) => setDirectiveValue(e.target.value)}
              placeholder="Enter directive for this chat..."
              className="directive-input"
            />
            <div className="directive-actions">
              <button onClick={saveDirective} className="save-btn">Save</button>
              <button onClick={() => setShowDirectiveEditor(false)} className="cancel-btn">Cancel</button>
            </div>
          </div>
        )}
        
        {!showDirectiveEditor && chat.directive && (
          <div className="directive-display">{chat.directive}</div>
        )}
      </div>

      <div className="messages-container">
        {chat.messages.length === 0 ? (
          <div className="welcome-message">
            <p>👋 Welcome to Void IDE Local!</p>
            <p>Start a conversation with your AI coding assistant.</p>
            <p>Your directive: <strong>{chat.directive || 'General coding assistant'}</strong></p>
          </div>
        ) : (
          chat.messages.map((message) => (
            <div 
              key={message.id} 
              className={`message ${message.role} ${message.isError ? 'error' : ''}`}
            >
              <div className="message-avatar">
                {message.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className="message-content">
                {message.role === 'assistant' ? formatContent(message.content) : message.content}
                {message.isStreaming && <span className="streaming-indicator">...</span>}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything about your code..."
          disabled={isLoading || isStreaming}
          className="chat-input"
          rows={3}
        />
        <button 
          onClick={sendMessage} 
          disabled={isLoading || isStreaming || !input.trim()}
          className="send-btn"
        >
          {isLoading || isStreaming ? '⏳' : '📤'}
        </button>
      </div>
    </div>
  );
}

export default ChatPanel;
