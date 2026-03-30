import React from 'react';
import Editor from '@monaco-editor/react';
import { GeneratedFile } from '../core/GeminiBuilder';
import { FileCode, X } from 'lucide-react';

interface CodeEditorProps {
  files: GeneratedFile[];
  onClose: () => void;
  onFileChange: (path: string, content: string) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ files, onClose, onFileChange }) => {
  const [selectedFile, setSelectedFile] = React.useState<GeneratedFile | null>(files[0] || null);

  if (!selectedFile && files.length > 0) {
    setSelectedFile(files[0]);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-8">
      <div className="w-full h-full max-w-6xl bg-[#0a0a0a] border border-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-bottom border-gray-800 bg-[#0f0f0f]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <FileCode className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">AST Code Explorer</h2>
              <p className="text-[10px] text-gray-500 font-mono">Review and edit generated source code</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-right border-gray-800 bg-[#0d0d0d] overflow-y-auto">
            <div className="p-4 border-bottom border-gray-800">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Project Files</span>
            </div>
            <div className="py-2">
              {files.map((file) => (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left px-6 py-2.5 text-xs font-mono transition-all flex items-center gap-3 ${
                    selectedFile?.path === file.path 
                      ? 'bg-blue-500/10 text-blue-400 border-right-2 border-blue-400' 
                      : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5 opacity-50" />
                  <span className="truncate">{file.path}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Editor */}
          <div className="flex-1 bg-black">
            {selectedFile ? (
              <Editor
                height="100%"
                defaultLanguage={selectedFile.path.endsWith('.ts') || selectedFile.path.endsWith('.tsx') ? 'typescript' : 'javascript'}
                theme="vs-dark"
                value={selectedFile.content}
                onChange={(value) => onFileChange(selectedFile.path, value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  fontFamily: 'JetBrains Mono, monospace',
                  padding: { top: 20 },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500 font-mono text-sm">
                Select a file to view code
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-top border-gray-800 bg-[#0f0f0f] flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="text-[10px] text-gray-500 font-mono">
              PATH: <span className="text-gray-300">{selectedFile?.path}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] text-gray-500 font-mono uppercase">VFS Synced</span>
          </div>
        </div>
      </div>
    </div>
  );
};
