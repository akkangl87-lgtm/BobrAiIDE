const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const Ollama = require('ollama').Ollama;

let mainWindow;
const ollama = new Ollama({ host: 'http://127.0.0.1:11434' });

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../public/icon.png'),
    titleBarStyle: 'default',
    frame: true
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handlers for file operations
ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('write-file', async (event, filePath, content) => {
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('list-directory', async (event, dirPath) => {
  try {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });
    const result = items.map(item => ({
      name: item.name,
      isDirectory: item.isDirectory(),
      path: path.join(dirPath, item.name)
    }));
    return { success: true, items: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('open-dialog', async (event, options) => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, options);
    return { success: true, ...result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('save-dialog', async (event, options) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, options);
    return { success: true, ...result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Ollama AI handlers
ipcMain.handle('ollama-chat', async (event, model, messages, systemPrompt) => {
  try {
    const allMessages = systemPrompt 
      ? [{ role: 'system', content: systemPrompt }, ...messages]
      : messages;
    
    const response = await ollama.chat({
      model: model,
      messages: allMessages,
      stream: false
    });
    
    return { success: true, content: response.message.content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('ollama-stream', async (event, model, messages, systemPrompt) => {
  try {
    const allMessages = systemPrompt 
      ? [{ role: 'system', content: systemPrompt }, ...messages]
      : messages;
    
    const stream = await ollama.chat({
      model: model,
      messages: allMessages,
      stream: true
    });
    
    for await (const part of stream) {
      mainWindow.webContents.send('ollama-stream-chunk', part.message?.content || '');
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('ollama-list-models', async () => {
  try {
    const models = await ollama.list();
    return { success: true, models: models.models };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Code analysis and tools
ipcMain.handle('analyze-code', async (event, code, language) => {
  try {
    // Basic code analysis - can be extended
    const lines = code.split('\n');
    const analysis = {
      lineCount: lines.length,
      charCount: code.length,
      nonEmptyLines: lines.filter(l => l.trim().length > 0).length,
      language: language
    };
    return { success: true, analysis };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
