# Local AI IDE

A powerful, local AI-powered Integrated Development Environment built with Electron, React, and Monaco Editor. It leverages Ollama for running large language models locally on your machine, providing intelligent coding assistance without sending your code to the cloud.

## Features

### 🤖 AI-Powered Coding Assistant
- **Local LLM Integration**: Works with Ollama to run models like CodeLlama, Llama 2, Mistral, and more completely offline
- **Streaming Responses**: Real-time AI responses as they're generated
- **Multiple Chat Contexts**: Create separate conversations for different tasks/projects
- **Custom Directives**: Set specific instructions for each chat context

### 📁 Smart Context Management
- **File Context**: Add relevant files to your chat context for better AI understanding
- **Project Analysis**: Automatic project structure analysis
- **File Watching**: Real-time updates when files change externally

### 💻 Full-Featured Code Editor
- **Monaco Editor**: The same editor that powers VS Code
- **Multi-language Support**: Syntax highlighting for 50+ programming languages
- **Tabbed Interface**: Work with multiple files simultaneously
- **Auto-save & Dirty Tracking**: Never lose your work

### 🔌 Extensibility
- **VSIX Support**: Install VS Code extensions (in development)
- **Language Server Protocol**: Full LSP support for advanced language features

### 🎨 Modern UI/UX
- **Dark Theme**: Easy on the eyes for long coding sessions
- **Responsive Layout**: Adapts to your workflow
- **Sidebar Navigation**: Easy file and context management

## Getting Started

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Ollama** - Install from [ollama.ai](https://ollama.ai)
3. **At least one Ollama model** installed:
   ```bash
   ollama pull codellama
   # or
   ollama pull llama2
   # or
   ollama pull mistral
   ```

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/local-ai-ide.git
   cd local-ai-ide
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

### Building for Production

```bash
npm run electron:build
```

This will create distributable packages for Windows, macOS, and Linux in the `dist-electron` directory.

## Usage

### Opening a Project
1. Click "Open Folder" on the welcome screen
2. Navigate to your project directory
3. Browse files in the sidebar

### Creating a Chat Context
1. Click the "+" button in the "Chat Contexts" section
2. Enter a name for your context
3. Select an AI model from the dropdown

### Adding Directives
Directives are instructions that tell the AI how to behave:
- "Be concise and only show code"
- "Explain your reasoning step by step"
- "Focus on performance optimization"
- "Use TypeScript for all examples"

### Adding Files to Context
1. In the chat panel, click "Add Files"
2. Select relevant files from your project
3. The AI will consider these files when responding

### Keyboard Shortcuts
- `Ctrl/Cmd + S`: Save current file
- `Ctrl/Cmd + P`: Quick file search (coming soon)
- `Ctrl/Cmd + Shift + P`: Command palette (coming soon)

## Architecture

```
local-ai-ide/
├── electron/           # Electron main process
│   ├── main.js        # Main entry point
│   └── preload.js     # Preload script for IPC
├── src/               # React frontend
│   ├── components/    # React components
│   │   ├── ChatPanel.tsx
│   │   ├── CodeEditor.tsx
│   │   └── Sidebar.tsx
│   ├── store/         # Zustand state management
│   ├── types/         # TypeScript types
│   └── App.tsx        # Main app component
└── package.json
```

## Configuration

### Ollama Settings
The IDE connects to Ollama at `http://localhost:11434` by default. If you've configured Ollama differently, update the connection in `electron/main.js`.

### Model Selection
Choose from any installed Ollama model in the sidebar dropdown. Recommended models for coding:
- `codellama` - Specialized for code
- `llama2` - General purpose, good at code
- `mistral` - Fast and capable
- `mixtral` - High quality, slower

## Troubleshooting

### "Failed to load Ollama models"
- Make sure Ollama is running: `ollama serve`
- Check if models are installed: `ollama list`
- Verify Ollama is accessible at localhost:11434

### Models not appearing
- Pull a model: `ollama pull codellama`
- Restart the IDE

### File changes not detected
- Check file permissions
- Ensure the file watcher has access to the directory

## Roadmap

- [ ] Enhanced VSIX extension support
- [ ] Integrated terminal
- [ ] Git integration
- [ ] Debugging support
- [ ] AI-powered refactoring tools
- [ ] Code completion (tab-complete style)
- [ ] Diff view for AI suggestions
- [ ] Custom themes
- [ ] Plugin API

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Acknowledgments

- Inspired by [Cursor](https://cursor.sh), [Void IDE](https://github.com/RonishNadar/void-ide), and [Claude Code](https://claude.ai)
- Built with [Electron](https://www.electronjs.org/), [React](https://react.dev/), and [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- Powered by [Ollama](https://ollama.ai/)

---

Made with ❤️ for developers who value privacy and local computing.
