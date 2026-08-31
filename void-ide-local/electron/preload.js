const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // File operations
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  listDirectory: (dirPath) => ipcRenderer.invoke('list-directory', dirPath),
  openDialog: (options) => ipcRenderer.invoke('open-dialog', options),
  saveDialog: (options) => ipcRenderer.invoke('save-dialog', options),
  
  // Ollama AI operations
  ollamaChat: (model, messages, systemPrompt) => 
    ipcRenderer.invoke('ollama-chat', model, messages, systemPrompt),
  ollamaStream: (model, messages, systemPrompt) => 
    ipcRenderer.invoke('ollama-stream', model, messages, systemPrompt),
  ollamaListModels: () => ipcRenderer.invoke('ollama-list-models'),
  
  // Code analysis
  analyzeCode: (code, language) => ipcRenderer.invoke('analyze-code', code, language),
  
  // Event listeners for streaming
  onOllamaStreamChunk: (callback) => {
    ipcRenderer.on('ollama-stream-chunk', (event, chunk) => callback(chunk));
  },
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  }
});
