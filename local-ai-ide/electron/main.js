const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const { Ollama } = require('ollama');
const chokidar = require('chokidar');
const { glob } = require('glob');

let mainWindow;
let ollama;
const fileWatchers = new Map();
const contextCache = new Map();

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
    titleBarStyle: 'hiddenInset',
    frame: true,
    backgroundColor: '#1e1e1e'
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    fileWatchers.forEach(watcher => watcher.close());
    fileWatchers.clear();
  });
}

app.whenReady().then(() => {
  ollama = new Ollama({ host: 'http://localhost:11434' });
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers for File Operations
ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('write-file', async (event, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('list-directory', async (event, dirPath) => {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const files = entries.map(entry => ({
      name: entry.name,
      isDirectory: entry.isDirectory(),
      path: path.join(dirPath, entry.name)
    }));
    return { success: true, files };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('open-file-dialog', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, options);
  return result;
});

ipcMain.handle('save-file-dialog', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, options);
  return result;
});

// AI Agent IPC Handlers
ipcMain.handle('ollama-chat', async (event, messages, model = 'codellama') => {
  try {
    const response = await ollama.chat({
      model: model,
      messages: messages,
      stream: false
    });
    return { success: true, message: response.message };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('ollama-stream', async (event, messages, model = 'codellama') => {
  try {
    const stream = await ollama.chat({
      model: model,
      messages: messages,
      stream: true
    });
    
    for await (const part of stream) {
      mainWindow.webContents.send('ollama-stream-chunk', part.message?.content || '');
    }
    mainWindow.webContents.send('ollama-stream-end');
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

// Context System IPC Handlers
ipcMain.handle('build-context', async (event, options) => {
  const { filePaths, maxTokens = 8000, includePatterns = [], excludePatterns = [] } = options;
  
  try {
    const context = [];
    
    for (const filePath of filePaths) {
      if (excludePatterns.some(pattern => filePath.includes(pattern))) {
        continue;
      }
      
      if (includePatterns.length > 0 && !includePatterns.some(pattern => filePath.includes(pattern))) {
        continue;
      }
      
      try {
        const content = await fs.readFile(filePath, 'utf-8');
        const relativePath = path.relative(app.getAppPath(), filePath);
        
        // Truncate if too long
        const truncatedContent = content.length > maxTokens 
          ? content.substring(0, maxTokens) + '\n... [truncated]' 
          : content;
        
        context.push({
          path: relativePath,
          content: truncatedContent,
          tokens: truncatedContent.length
        });
        
        contextCache.set(filePath, {
          content,
          lastModified: Date.now()
        });
      } catch (error) {
        console.error(`Error reading ${filePath}:`, error);
      }
    }
    
    return { success: true, context };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('watch-files', async (event, paths) => {
  try {
    const watcher = chokidar.watch(paths, {
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 100,
        pollInterval: 100
      }
    });
    
    watcher.on('change', (filePath) => {
      mainWindow.webContents.send('file-changed', filePath);
    });
    
    watcher.on('add', (filePath) => {
      mainWindow.webContents.send('file-added', filePath);
    });
    
    watcher.on('unlink', (filePath) => {
      contextCache.delete(filePath);
      mainWindow.webContents.send('file-deleted', filePath);
    });
    
    const watcherId = Math.random().toString(36).substring(7);
    fileWatchers.set(watcherId, watcher);
    
    return { success: true, watcherId };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('unwatch-files', async (event, watcherId) => {
  const watcher = fileWatchers.get(watcherId);
  if (watcher) {
    await watcher.close();
    fileWatchers.delete(watcherId);
    return { success: true };
  }
  return { success: false, error: 'Watcher not found' };
});

// Project Analysis
ipcMain.handle('analyze-project', async (event, projectPath) => {
  try {
    const patterns = ['**/*.{js,ts,tsx,jsx,py,rs,go,java,c,cpp,h,hpp}'];
    const files = await glob(patterns, {
      cwd: projectPath,
      absolute: true,
      ignore: ['**/node_modules/**', '**/.git/**', '**/dist/**', '**/build/**']
    });
    
    const structure = [];
    for (const file of files.slice(0, 100)) { // Limit to 100 files
      const relativePath = path.relative(projectPath, file);
      const stats = await fs.stat(file);
      structure.push({
        path: relativePath,
        size: stats.size,
        modified: stats.mtime
      });
    }
    
    return { success: true, structure, totalFiles: files.length };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Code Tools
ipcMain.handle('execute-code', async (event, code, language) => {
  const { exec } = require('child_process');
  const util = require('util');
  const execPromise = util.promisify(exec);
  
  try {
    let command;
    switch (language) {
      case 'javascript':
      case 'typescript':
        command = `node -e "${code.replace(/"/g, '\\"')}"`;
        break;
      case 'python':
        command = `python3 -c "${code.replace(/"/g, '\\"')}"`;
        break;
      default:
        return { success: false, error: 'Unsupported language' };
    }
    
    const { stdout, stderr } = await execPromise(command);
    return { success: true, output: stdout || stderr };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// VSIX Extension Support
ipcMain.handle('install-vsix', async (event, vsixPath) => {
  // Basic VSIX installation support
  // In production, this would integrate with the Monaco extension host
  try {
    const archiver = require('archiver');
    const zip = require('adm-zip');
    
    const vsix = new zip(vsixPath);
    const extensionJson = vsix.readAsText('extension.vsixmanifest');
    
    return { success: true, manifest: JSON.parse(extensionJson) };
  } catch (error) {
    return { success: false, error: 'VSIX installation requires additional setup' };
  }
});

console.log('Electron main process started');
