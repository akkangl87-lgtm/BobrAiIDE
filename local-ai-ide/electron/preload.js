const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // File Operations
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  listDirectory: (dirPath) => ipcRenderer.invoke('list-directory', dirPath),
  openFileDialog: (options) => ipcRenderer.invoke('open-file-dialog', options),
  saveFileDialog: (options) => ipcRenderer.invoke('save-file-dialog', options),
  
  // AI Agent Operations
  ollamaChat: (messages, model) => ipcRenderer.invoke('ollama-chat', messages, model),
  ollamaStream: (messages, model) => ipcRenderer.invoke('ollama-stream', messages, model),
  ollamaListModels: () => ipcRenderer.invoke('ollama-list-models'),
  
  // Context System
  buildContext: (options) => ipcRenderer.invoke('build-context', options),
  watchFiles: (paths) => ipcRenderer.invoke('watch-files', paths),
  unwatchFiles: (watcherId) => ipcRenderer.invoke('unwatch-files', watcherId),
  
  // Project Analysis
  analyzeProject: (projectPath) => ipcRenderer.invoke('analyze-project', projectPath),
  
  // Code Tools
  executeCode: (code, language) => ipcRenderer.invoke('execute-code', code, language),
  
  // Extension Support
  installVsix: (vsixPath) => ipcRenderer.invoke('install-vsix', vsixPath),
  
  // Event Listeners
  onFileChanged: (callback) => {
    ipcRenderer.on('file-changed', (event, filePath) => callback(filePath));
  },
  onFileAdded: (callback) => {
    ipcRenderer.on('file-added', (event, filePath) => callback(filePath));
  },
  onFileDeleted: (callback) => {
    ipcRenderer.on('file-deleted', (event, filePath) => callback(filePath));
  },
  onOllamaStreamChunk: (callback) => {
    ipcRenderer.on('ollama-stream-chunk', (event, chunk) => callback(chunk));
  },
  onOllamaStreamEnd: (callback) => {
    ipcRenderer.on('ollama-stream-end', () => callback());
  },
  
  removeListeners: () => {
    ipcRenderer.removeAllListeners('file-changed');
    ipcRenderer.removeAllListeners('file-added');
    ipcRenderer.removeAllListeners('file-deleted');
    ipcRenderer.removeAllListeners('ollama-stream-chunk');
    ipcRenderer.removeAllListeners('ollama-stream-end');
  }
});

console.log('Preload script loaded');
