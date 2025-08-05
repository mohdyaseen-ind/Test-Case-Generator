import React, { useState } from 'react';
import { GitHubIntegration } from './components/GitHubIntegration';
import { FileExplorer } from './components/FileExplorer';
import { TestCaseSummary } from './components/TestCaseSummary';
import { CodeGenerator } from './components/CodeGenerator';
import { Header } from './components/Header';
import { GitBranch, Sparkles } from 'lucide-react';

export interface Repository {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  default_branch: string;
}

export interface FileItem {
  name: string;
  path: string;
  type: 'file' | 'dir';
  sha: string;
  content?: string;
  language?: string;
}

export interface TestCaseSummaryItem {
  id: string;
  title: string;
  description: string;
  framework: string;
  complexity: 'Low' | 'Medium' | 'High';
  estimatedTime: string;
  files: string[];
}

function App() {
  const [githubToken, setGithubToken] = useState<string>('');
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
  const [testSummaries, setTestSummaries] = useState<TestCaseSummaryItem[]>([]);
  const [selectedSummary, setSelectedSummary] = useState<TestCaseSummaryItem | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState<'auth' | 'files' | 'summary' | 'code'>('auth');

  const handleRepoSelect = (repo: Repository) => {
    setSelectedRepo(repo);
    setCurrentStep('files');
  };

  const handleFilesSelect = (files: FileItem[]) => {
    setSelectedFiles(files);
  };

  const handleGenerateSummaries = async () => {
    setIsGenerating(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock test case summaries based on selected files
    const mockSummaries: TestCaseSummaryItem[] = [
      {
        id: '1',
        title: 'Component Unit Tests',
        description: 'Generate comprehensive unit tests for React components including props validation, state management, and event handling.',
        framework: 'Jest + React Testing Library',
        complexity: 'Medium',
        estimatedTime: '15-20 minutes',
        files: selectedFiles.map(f => f.name)
      },
      {
        id: '2',
        title: 'Integration Tests',
        description: 'Create integration tests to verify component interactions and data flow between multiple components.',
        framework: 'Jest + React Testing Library',
        complexity: 'High',
        estimatedTime: '25-30 minutes',
        files: selectedFiles.map(f => f.name)
      },
      {
        id: '3',
        title: 'Accessibility Tests',
        description: 'Generate tests to ensure components meet accessibility standards and are screen reader friendly.',
        framework: 'Jest + jest-axe',
        complexity: 'Low',
        estimatedTime: '10-15 minutes',
        files: selectedFiles.map(f => f.name)
      },
      {
        id: '4',
        title: 'Performance Tests',
        description: 'Create performance benchmarks and tests to monitor component rendering and memory usage.',
        framework: 'Jest + React Performance Testing',
        complexity: 'High',
        estimatedTime: '30-35 minutes',
        files: selectedFiles.map(f => f.name)
      }
    ];
    
    setTestSummaries(mockSummaries);
    setCurrentStep('summary');
    setIsGenerating(false);
  };

  const handleSummarySelect = (summary: TestCaseSummaryItem) => {
    setSelectedSummary(summary);
  };

  const handleGenerateCode = async () => {
    if (!selectedSummary) return;
    
    setIsGenerating(true);
    setCurrentStep('code');
    
    // Simulate AI code generation delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Mock generated test code
    const mockCode = `import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from '../App';

describe('App Component', () => {
  beforeEach(() => {
    render(<App />);
  });

  test('renders without crashing', () => {
    expect(screen.getByText(/start prompting/i)).toBeInTheDocument();
  });

  test('displays centered content', () => {
    const container = screen.getByText(/start prompting/i).closest('div');
    expect(container).toHaveClass('flex', 'items-center', 'justify-center');
  });

  test('applies correct styling classes', () => {
    const mainContainer = screen.getByText(/start prompting/i).closest('div');
    expect(mainContainer).toHaveClass('min-h-screen', 'bg-gray-100');
  });

  test('has accessible text content', () => {
    const text = screen.getByText(/start prompting/i);
    expect(text).toBeVisible();
    expect(text.tagName).toBe('P');
  });
});

// Additional test suite for component interactions
describe('App Component Interactions', () => {
  test('maintains responsiveness on different viewport sizes', () => {
    // Test responsive behavior
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });
    
    render(<App />);
    const container = screen.getByText(/start prompting/i).closest('div');
    expect(container).toHaveClass('min-h-screen');
  });

  test('preserves layout integrity', () => {
    render(<App />);
    const mainDiv = document.querySelector('.min-h-screen');
    expect(mainDiv).toBeInTheDocument();
    expect(mainDiv).toHaveClass('flex', 'items-center', 'justify-center');
  });
});`;
    
    setGeneratedCode(mockCode);
    setIsGenerating(false);
  };

  const handleStartOver = () => {
    setSelectedRepo(null);
    setSelectedFiles([]);
    setTestSummaries([]);
    setSelectedSummary(null);
    setGeneratedCode('');
    setCurrentStep('auth');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {currentStep === 'auth' && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center mb-6">
                <Sparkles className="w-12 h-12 text-blue-400 mr-3" />
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  AI Test Case Generator
                </h1>
              </div>
              <p className="text-xl text-gray-300 mb-8">
                Automatically generate comprehensive test cases for your GitHub repositories using AI
              </p>
            </div>
            
            <GitHubIntegration 
              onTokenSet={setGithubToken}
              onRepoSelect={handleRepoSelect}
              token={githubToken}
            />
          </div>
        )}

        {currentStep === 'files' && selectedRepo && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center mb-6">
              <GitBranch className="w-6 h-6 text-blue-400 mr-3" />
              <h2 className="text-2xl font-bold">{selectedRepo.name}</h2>
              <button
                onClick={handleStartOver}
                className="ml-auto px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                Change Repository
              </button>
            </div>
            
            <FileExplorer
              repository={selectedRepo}
              token={githubToken}
              onFilesSelect={handleFilesSelect}
              selectedFiles={selectedFiles}
            />
            
            {selectedFiles.length > 0 && (
              <div className="mt-8 text-center">
                <button
                  onClick={handleGenerateSummaries}
                  disabled={isGenerating}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 rounded-lg font-semibold transition-colors flex items-center mx-auto"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  {isGenerating ? 'Analyzing Files...' : 'Generate Test Case Summaries'}
                </button>
              </div>
            )}
          </div>
        )}

        {currentStep === 'summary' && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Test Case Summaries</h2>
              <button
                onClick={() => setCurrentStep('files')}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                Back to Files
              </button>
            </div>
            
            <TestCaseSummary
              summaries={testSummaries}
              onSummarySelect={handleSummarySelect}
              onGenerateCode={handleGenerateCode}
              selectedSummary={selectedSummary}
              isGenerating={isGenerating}
            />
          </div>
        )}

        {currentStep === 'code' && selectedSummary && (
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Generated Test Code</h2>
              <div className="flex gap-3">
                <button
                  onClick={() => setCurrentStep('summary')}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                >
                  Back to Summaries
                </button>
                <button
                  onClick={handleStartOver}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  Start Over
                </button>
              </div>
            </div>
            
            <CodeGenerator
              selectedSummary={selectedSummary}
              generatedCode={generatedCode}
              isGenerating={isGenerating}
              repository={selectedRepo}
              token={githubToken}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;