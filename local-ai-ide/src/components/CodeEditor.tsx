import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useAppStore } from '../store/appStore';

export const CodeEditor: React.FC = () => {
  const {
    openFiles,
    activeFilePath,
    editorConfig,
    setActiveFile,
    updateFileContent,
    closeFile,
    saveFile,
    setProjectRoot,
    loadModels,
  } = useAppStore();
  
  const [editorInstance, setEditorInstance] = useState<any>(null);
  
  useEffect(() => {
    loadModels();
  }, []);
  
  useEffect(() => {
    const handleFileChanged = (filePath: string) => {
      if (activeFilePath === filePath && editorInstance) {
        window.electronAPI.readFile(filePath).then((result) => {
          if (result.success && result.content) {
            updateFileContent(filePath, result.content);
          }
        });
      }
    };
    
    window.electronAPI.onFileChanged(handleFileChanged);
    
    return () => {
      window.electronAPI.removeListeners();
    };
  }, [activeFilePath, editorInstance]);
  
  const handleEditorMount = (editor: any) => {
    setEditorInstance(editor);
    
    editor.addCommand(
      // Using number codes for Ctrl/Cmd+S
      2048 | 49, // Ctrl/Cmd + S
      () => {
        if (activeFilePath) {
          saveFile(activeFilePath);
        }
      }
    );
  };
  
  const handleOpenFolder = async () => {
    const result = await window.electronAPI.openFileDialog({
      properties: ['openDirectory'],
    });
    
    if (!result.canceled && result.filePaths && result.filePaths.length > 0) {
      setProjectRoot(result.filePaths[0]);
    }
  };
  
  const activeFile = openFiles.find((f) => f.path === activeFilePath);
  
  const getLanguageFromPath = (path: string) => {
    const ext = path.split('.').pop()?.toLowerCase();
    const languageMap: Record<string, string> = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      py: 'python',
      rb: 'ruby',
      java: 'java',
      c: 'c',
      cpp: 'cpp',
      h: 'c',
      hpp: 'cpp',
      cs: 'csharp',
      go: 'go',
      rs: 'rust',
      php: 'php',
      html: 'html',
      css: 'css',
      scss: 'scss',
      json: 'json',
      md: 'markdown',
      yaml: 'yaml',
      yml: 'yaml',
      xml: 'xml',
      sql: 'sql',
      sh: 'shell',
    };
    return languageMap[ext || ''] || 'plaintext';
  };
  
  if (!activeFile) {
    return (
      <div className="editor-empty">
        <h2>Welcome to Local AI IDE</h2>
        <p>Open a folder to start coding with AI assistance.</p>
        <button onClick={handleOpenFolder} className="primary-btn">
          Open Folder
        </button>
        <div className="features">
          <h3>Features:</h3>
          <ul>
            <li>🤖 AI-powered coding assistant with local Ollama models</li>
            <li>📁 Smart context management for better AI responses</li>
            <li>💬 Multiple chat contexts with custom directives</li>
            <li>🔌 VSIX extension support</li>
            <li>⚡ Real-time file watching and updates</li>
          </ul>
        </div>
      </div>
    );
  }
  
  return (
    <div className="code-editor-container">
      <div className="editor-tabs">
        {openFiles.map((file) => (
          <div
            key={file.path}
            className={`editor-tab ${file.path === activeFilePath ? 'active' : ''} ${file.isDirty ? 'dirty' : ''}`}
            onClick={() => setActiveFile(file.path)}
          >
            <span className="tab-name">{file.path.split('/').pop()}</span>
            {file.isDirty && <span className="dirty-indicator">●</span>}
            <button
              className="close-tab"
              onClick={(e) => {
                e.stopPropagation();
                closeFile(file.path);
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      
      <div className="editor-wrapper">
        <Editor
          height="100%"
          language={getLanguageFromPath(activeFile.path)}
          value={activeFile.content}
          theme={editorConfig.theme === 'dark' ? 'vs-dark' : 'light'}
          onChange={(value) => {
            if (value !== undefined && activeFilePath) {
              updateFileContent(activeFilePath, value);
            }
          }}
          onMount={handleEditorMount}
          options={{
            fontSize: editorConfig.fontSize,
            tabSize: editorConfig.tabSize,
            wordWrap: editorConfig.wordWrap ? 'on' : 'off',
            minimap: { enabled: editorConfig.minimap },
            lineNumbers: editorConfig.lineNumbers ? 'on' : 'off',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            renderWhitespace: 'selection',
            bracketPairColorization: { enabled: true },
            suggestOnTriggerCharacters: true,
            quickSuggestions: {
              other: true,
              comments: false,
              strings: false,
            },
          }}
        />
      </div>
      
      <div className="editor-status-bar">
        <span>{activeFile.path}</span>
        <span>{getLanguageFromPath(activeFile.path)}</span>
        {activeFile.isDirty && <span className="unsaved">Unsaved changes</span>}
      </div>
    </div>
  );
};
