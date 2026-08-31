import React, { useEffect, useRef, useState } from 'react';
import * as monaco from 'monaco-editor';
import EditorContext from '../hooks/EditorContext';
import './Editor.css';

function Editor({ currentFile, setCurrentFile, activeChat }) {
  const editorRef = useRef(null);
  const monacoEditorRef = useRef(null);
  const [content, setContent] = useState('');
  const [filePath, setFilePath] = useState('');
  const [language, setLanguage] = useState('javascript');

  useEffect(() => {
    if (editorRef.current && !monacoEditorRef.current) {
      monacoEditorRef.current = monaco.editor.create(editorRef.current, {
        value: '',
        language: 'javascript',
        theme: 'vs-dark',
        automaticLayout: true,
        minimap: { enabled: true },
        fontSize: 14,
        wordWrap: 'on',
        scrollBeyondLastLine: false,
        renderWhitespace: 'selection',
        formatOnPaste: true,
        formatOnType: true,
        autoIndent: 'full',
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        tabSize: 2,
      });

      // Listen for content changes
      monacoEditorRef.current.onDidChangeModelContent(() => {
        const newValue = monacoEditorRef.current.getValue();
        setContent(newValue);
        
        // Update context for AI
        if (window.electronAPI && activeChat) {
          window.electronAPI.analyzeCode(newValue, language);
        }
      });

      // Save file on Ctrl+S / Cmd+S
      monacoEditorRef.current.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
        async () => {
          if (filePath) {
            await saveFile(filePath, monacoEditorRef.current.getValue());
          }
        }
      );
    }

    return () => {
      if (monacoEditorRef.current) {
        monacoEditorRef.current.dispose();
        monacoEditorRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (monacoEditorRef.current && activeChat) {
      // Provide current file content as context to the AI agent
      EditorContext.setFileContent(content, language);
    }
  }, [content, language, activeChat]);

  const saveFile = async (path, content) => {
    try {
      const result = await window.electronAPI.writeFile(path, content);
      if (result.success) {
        console.log('File saved successfully');
      } else {
        console.error('Failed to save file:', result.error);
      }
    } catch (error) {
      console.error('Error saving file:', error);
    }
  };

  const openFile = async () => {
    try {
      const result = await window.electronAPI.openDialog({
        properties: ['openFile']
      });
      
      if (result.success && !result.canceled && result.filePaths.length > 0) {
        const path = result.filePaths[0];
        const fileResult = await window.electronAPI.readFile(path);
        
        if (fileResult.success) {
          setFilePath(path);
          setContent(fileResult.content);
          
          if (monacoEditorRef.current) {
            monacoEditorRef.current.setValue(fileResult.content);
            
            // Detect language from file extension
            const ext = path.split('.').pop().toLowerCase();
            const langMap = {
              'js': 'javascript',
              'jsx': 'javascript',
              'ts': 'typescript',
              'tsx': 'typescript',
              'py': 'python',
              'java': 'java',
              'cpp': 'cpp',
              'c': 'c',
              'cs': 'csharp',
              'go': 'go',
              'rs': 'rust',
              'rb': 'ruby',
              'php': 'php',
              'html': 'html',
              'css': 'css',
              'scss': 'scss',
              'json': 'json',
              'xml': 'xml',
              'md': 'markdown',
              'sql': 'sql',
              'sh': 'shell',
              'yaml': 'yaml',
              'yml': 'yaml'
            };
            
            const detectedLang = langMap[ext] || 'plaintext';
            setLanguage(detectedLang);
            
            const model = monaco.editor.createModel(
              fileResult.content,
              detectedLang
            );
            monacoEditorRef.current.setModel(model);
          }
          
          setCurrentFile({ name: path.split('/').pop(), path });
        }
      }
    } catch (error) {
      console.error('Error opening file:', error);
    }
  };

  const saveFileAs = async () => {
    try {
      const result = await window.electronAPI.saveDialog({
        defaultPath: filePath || 'untitled.txt'
      });
      
      if (result.success && !result.canceled && result.filePath) {
        await saveFile(result.filePath, content);
        setFilePath(result.filePath);
        setCurrentFile({ name: result.filePath.split('/').pop(), path: result.filePath });
      }
    } catch (error) {
      console.error('Error saving file:', error);
    }
  };

  const insertText = (text) => {
    if (monacoEditorRef.current) {
      const position = monacoEditorRef.current.getPosition();
      monacoEditorRef.current.executeEdits('ai-insert', [{
        range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column),
        text: text
      }]);
    }
  };

  const replaceSelection = (text) => {
    if (monacoEditorRef.current) {
      const selection = monacoEditorRef.current.getSelection();
      if (selection) {
        monacoEditorRef.current.executeEdits('ai-replace', [{
          range: selection,
          text: text
        }]);
      }
    }
  };

  return (
    <div className="editor-container">
      <div className="editor-toolbar">
        <button className="toolbar-btn" onClick={openFile} title="Open File">
          📂 Open
        </button>
        <button className="toolbar-btn" onClick={saveFileAs} title="Save As">
          💾 Save As
        </button>
        {filePath && (
          <span className="file-path">{filePath}</span>
        )}
      </div>
      <div ref={editorRef} className="monaco-editor"></div>
    </div>
  );
}

export default Editor;
