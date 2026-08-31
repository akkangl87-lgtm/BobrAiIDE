import { createContext } from 'react';

const EditorContext = createContext(null);

let currentFileContent = '';
let currentLanguage = 'plaintext';

EditorContext.setFileContent = (content, language) => {
  currentFileContent = content;
  currentLanguage = language || 'plaintext';
};

EditorContext.getFileContent = () => currentFileContent;
EditorContext.getLanguage = () => currentLanguage;

export default EditorContext;
