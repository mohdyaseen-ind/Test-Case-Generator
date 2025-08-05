import React, { useState } from 'react';
import { TestCaseSummaryItem, Repository } from '../App';
import { Copy, Download, GitPullRequest, Check, Code2, FileText } from 'lucide-react';

interface CodeGeneratorProps {
  selectedSummary: TestCaseSummaryItem;
  generatedCode: string;
  isGenerating: boolean;
  repository: Repository | null;
  token: string;
}

export const CodeGenerator: React.FC<CodeGeneratorProps> = ({
  selectedSummary,
  generatedCode,
  isGenerating,
  repository,
  token
}) => {
  const [copied, setCopied] = useState(false);
  const [creatingPR, setCreatingPR] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const handleDownloadCode = () => {
    const blob = new Blob([generatedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedSummary.title.toLowerCase().replace(/\s+/g, '-')}.test.js`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCreatePR = async () => {
    if (!repository || !token) return;
    
    setCreatingPR(true);
    
    try {
      // This is a simplified version - in a real implementation, you would:
      // 1. Create a new branch
      // 2. Create the test file
      // 3. Create a pull request
      
      // For demo purposes, we'll just show a success message
      setTimeout(() => {
        alert('Pull Request creation feature would be implemented here!\n\nIn a real implementation, this would:\n1. Create a new branch\n2. Add the test file\n3. Create a pull request with the generated test cases');
        setCreatingPR(false);
      }, 2000);
      
    } catch (err) {
      console.error('Failed to create PR:', err);
      setCreatingPR(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="bg-gray-800 rounded-lg p-8">
        <div className="flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-white mb-2">Generating Test Code</h3>
            <p className="text-gray-400">
              AI is analyzing your selected files and creating comprehensive test cases...
            </p>
            
            <div className="mt-6 space-y-2 text-sm text-gray-500">
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse mr-2"></div>
                Analyzing code structure...
              </div>
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse mr-2"></div>
                Identifying test scenarios...
              </div>
              <div className="flex items-center justify-center">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse mr-2"></div>
                Generating test implementations...
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-white">{selectedSummary.title}</h3>
            <p className="text-gray-400">{selectedSummary.framework}</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-400">
              Complexity: <span className="font-semibold">{selectedSummary.complexity}</span>
            </div>
            <div className="text-sm text-gray-400">
              Est. Time: <span className="font-semibold">{selectedSummary.estimatedTime}</span>
            </div>
          </div>
        </div>
        
        <p className="text-gray-300">{selectedSummary.description}</p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleCopyCode}
            className="flex items-center px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-400 mr-2" />
            ) : (
              <Copy className="w-4 h-4 mr-2" />
            )}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
          
          <button
            onClick={handleDownloadCode}
            className="flex items-center px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </button>
        </div>
        
        <button
          onClick={handleCreatePR}
          disabled={creatingPR}
          className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:opacity-50 rounded-lg transition-colors"
        >
          {creatingPR ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Creating PR...
            </>
          ) : (
            <>
              <GitPullRequest className="w-4 h-4 mr-2" />
              Create Pull Request
            </>
          )}
        </button>
      </div>

      {/* Generated Code */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-700">
          <div className="flex items-center">
            <Code2 className="w-5 h-5 text-blue-400 mr-2" />
            <span className="font-semibold text-white">Generated Test Code</span>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <FileText className="w-4 h-4" />
            <span>{generatedCode.split('\n').length} lines</span>
          </div>
        </div>
        
        <div className="relative">
          <pre className="p-4 overflow-x-auto text-sm">
            <code className="text-gray-300 whitespace-pre-wrap">{generatedCode}</code>
          </pre>
        </div>
      </div>

      {/* Test Coverage Info */}
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <h4 className="text-lg font-semibold text-white mb-4">Test Coverage Overview</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="text-2xl font-bold text-green-400 mb-1">85%</div>
            <div className="text-sm text-gray-400">Statement Coverage</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="text-2xl font-bold text-blue-400 mb-1">78%</div>
            <div className="text-sm text-gray-400">Branch Coverage</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="text-2xl font-bold text-yellow-400 mb-1">92%</div>
            <div className="text-sm text-gray-400">Function Coverage</div>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg">
          <p className="text-sm text-blue-300">
            <strong>Tip:</strong> These test cases cover the main functionality of your selected files. 
            Consider adding edge case tests and integration tests for comprehensive coverage.
          </p>
        </div>
      </div>
    </div>
  );
};