import { create } from 'zustand';
import type { ChatContext, ChatMessage, FileNode, EditorConfig, AIModel } from '../types';

interface AppState {
  contexts: ChatContext[];
  activeContextId: string | null;
  projectRoot: string | null;
  fileTree: FileNode[];
  openFiles: Array<{ path: string; content: string; isDirty: boolean }>;
  activeFilePath: string | null;
  availableModels: AIModel[];
  selectedModel: string;
  editorConfig: EditorConfig;
  sidebarVisible: boolean;
  chatPanelVisible: boolean;
  isLoading: boolean;
  error: string | null;
  
  createContext: (name: string, directives: string[], model: string) => void;
  deleteContext: (id: string) => void;
  setActiveContext: (id: string) => void;
  addMessage: (contextId: string, message: ChatMessage) => void;
  updateContextDirectives: (contextId: string, directives: string[]) => void;
  addFileToContext: (contextId: string, filePath: string) => void;
  removeFileFromContext: (contextId: string, filePath: string) => void;
  setProjectRoot: (root: string) => void;
  setFileTree: (tree: FileNode[]) => void;
  openFile: (path: string, content: string) => void;
  closeFile: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  saveFile: (path: string) => Promise<void>;
  setActiveFile: (path: string) => void;
  loadModels: () => Promise<void>;
  setSelectedModel: (model: string) => void;
  updateEditorConfig: (config: Partial<EditorConfig>) => void;
  toggleSidebar: () => void;
  toggleChatPanel: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useAppStore = create<AppState>((set, get) => ({
  contexts: [],
  activeContextId: null,
  projectRoot: null,
  fileTree: [],
  openFiles: [],
  activeFilePath: null,
  availableModels: [],
  selectedModel: 'codellama',
  editorConfig: {
    theme: 'dark',
    fontSize: 14,
    tabSize: 2,
    wordWrap: true,
    minimap: true,
    lineNumbers: true,
  },
  sidebarVisible: true,
  chatPanelVisible: true,
  isLoading: false,
  error: null,
  
  createContext: (name, directives, model) => {
    const newContext: ChatContext = {
      id: generateId(),
      name,
      directives,
      files: [],
      model,
      messages: [{
        role: 'system',
        content: `You are an AI coding assistant. ${directives.join(' ')}`,
        timestamp: Date.now(),
      }],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    set((state) => ({
      contexts: [...state.contexts, newContext],
      activeContextId: newContext.id,
    }));
  },
  
  deleteContext: (id) => {
    set((state) => ({
      contexts: state.contexts.filter((c) => c.id !== id),
      activeContextId: state.activeContextId === id ? null : state.activeContextId,
    }));
  },
  
  setActiveContext: (id) => set({ activeContextId: id }),
  
  addMessage: (contextId, message) => {
    set((state) => ({
      contexts: state.contexts.map((c) =>
        c.id === contextId
          ? { ...c, messages: [...c.messages, message], updatedAt: Date.now() }
          : c
      ),
    }));
  },
  
  updateContextDirectives: (contextId, directives) => {
    set((state) => ({
      contexts: state.contexts.map((c) =>
        c.id === contextId
          ? {
              ...c,
              directives,
              messages: [
                {
                  role: 'system',
                  content: `You are an AI coding assistant. ${directives.join(' ')}`,
                  timestamp: Date.now(),
                },
                ...c.messages.filter((m) => m.role !== 'system'),
              ],
              updatedAt: Date.now(),
            }
          : c
      ),
    }));
  },
  
  addFileToContext: (contextId, filePath) => {
    set((state) => ({
      contexts: state.contexts.map((c) =>
        c.id === contextId && !c.files.includes(filePath)
          ? { ...c, files: [...c.files, filePath], updatedAt: Date.now() }
          : c
      ),
    }));
  },
  
  removeFileFromContext: (contextId, filePath) => {
    set((state) => ({
      contexts: state.contexts.map((c) =>
        c.id === contextId
          ? { ...c, files: c.files.filter((f) => f !== filePath), updatedAt: Date.now() }
          : c
      ),
    }));
  },
  
  setProjectRoot: (root) => set({ projectRoot: root }),
  setFileTree: (tree) => set({ fileTree: tree }),
  
  openFile: (path, content) => {
    set((state) => {
      const existing = state.openFiles.find((f) => f.path === path);
      if (existing) {
        return { activeFilePath: path };
      }
      return {
        openFiles: [...state.openFiles, { path, content, isDirty: false }],
        activeFilePath: path,
      };
    });
  },
  
  closeFile: (path) => {
    set((state) => {
      const file = state.openFiles.find((f) => f.path === path);
      if (file?.isDirty) {
        return state;
      }
      const newOpenFiles = state.openFiles.filter((f) => f.path !== path);
      return {
        openFiles: newOpenFiles,
        activeFilePath:
          state.activeFilePath === path
            ? newOpenFiles.length > 0
              ? newOpenFiles[newOpenFiles.length - 1].path
              : null
            : state.activeFilePath,
      };
    });
  },
  
  updateFileContent: (path, content) => {
    set((state) => ({
      openFiles: state.openFiles.map((f) =>
        f.path === path ? { ...f, content, isDirty: true } : f
      ),
    }));
  },
  
  saveFile: async (path) => {
    const state = get();
    const file = state.openFiles.find((f) => f.path === path);
    if (!file) return;
    
    try {
      const result = await window.electronAPI.writeFile(path, file.content);
      if (result.success) {
        set((state) => ({
          openFiles: state.openFiles.map((f) =>
            f.path === path ? { ...f, isDirty: false } : f
          ),
        }));
      } else {
        set({ error: result.error || 'Failed to save file' });
      }
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },
  
  setActiveFile: (path) => set({ activeFilePath: path }),
  
  loadModels: async () => {
    try {
      const result = await window.electronAPI.ollamaListModels();
      if (result.success && result.models) {
        set({ availableModels: result.models });
        if (result.models.length > 0 && !get().selectedModel) {
          set({ selectedModel: result.models[0].name });
        }
      }
    } catch (error) {
      set({ error: 'Failed to load Ollama models. Make sure Ollama is running.' });
    }
  },
  
  setSelectedModel: (model) => set({ selectedModel: model }),
  
  updateEditorConfig: (config) =>
    set((state) => ({
      editorConfig: { ...state.editorConfig, ...config },
    })),
  
  toggleSidebar: () => set((state) => ({ sidebarVisible: !state.sidebarVisible })),
  toggleChatPanel: () => set((state) => ({ chatPanelVisible: !state.chatPanelVisible })),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));
