export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: number;
}

export interface ChatContext {
  id: string;
  name: string;
  directives: string[];
  files: string[];
  model: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

export interface ProjectStructure {
  path: string;
  totalFiles: number;
  structure: Array<{
    path: string;
    size: number;
    modified: Date;
  }>;
}

export interface AIModel {
  name: string;
  size: number;
  digest: string;
  modified_at: string;
}

export interface EditorConfig {
  theme: 'dark' | 'light';
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  lineNumbers: boolean;
}

declare global {
  interface Window {
    electronAPI: {
      readFile: (filePath: string) => Promise<{ success: boolean; content?: string; error?: string }>;
      writeFile: (filePath: string, content: string) => Promise<{ success: boolean; error?: string }>;
      listDirectory: (dirPath: string) => Promise<{ success: boolean; files?: Array<{ name: string; isDirectory: boolean; path: string }>; error?: string }>;
      openFileDialog: (options: any) => Promise<any>;
      saveFileDialog: (options: any) => Promise<any>;
      
      ollamaChat: (messages: ChatMessage[], model?: string) => Promise<{ success: boolean; message?: ChatMessage; error?: string }>;
      ollamaStream: (messages: ChatMessage[], model?: string) => Promise<{ success: boolean; error?: string }>;
      ollamaListModels: () => Promise<{ success: boolean; models?: AIModel[]; error?: string }>;
      
      buildContext: (options: { filePaths: string[]; maxTokens?: number; includePatterns?: string[]; excludePatterns?: string[] }) => Promise<{ success: boolean; context?: Array<{ path: string; content: string; tokens: number }>; error?: string }>;
      watchFiles: (paths: string[]) => Promise<{ success: boolean; watcherId?: string; error?: string }>;
      unwatchFiles: (watcherId: string) => Promise<{ success: boolean; error?: string }>;
      
      analyzeProject: (projectPath: string) => Promise<{ success: boolean; structure?: any[]; totalFiles?: number; error?: string }>;
      
      executeCode: (code: string, language: string) => Promise<{ success: boolean; output?: string; error?: string }>;
      
      installVsix: (vsixPath: string) => Promise<{ success: boolean; manifest?: any; error?: string }>;
      
      onFileChanged: (callback: (filePath: string) => void) => void;
      onFileAdded: (callback: (filePath: string) => void) => void;
      onFileDeleted: (callback: (filePath: string) => void) => void;
      onOllamaStreamChunk: (callback: (chunk: string) => void) => void;
      onOllamaStreamEnd: (callback: () => void) => void;
      removeListeners: () => void;
    };
  }
}

export {};
