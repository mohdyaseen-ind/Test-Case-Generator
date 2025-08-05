import React from 'react';
import { TestCaseSummaryItem } from '../App';
import { Clock, Code, Zap, CheckCircle, ArrowRight } from 'lucide-react';

interface TestCaseSummaryProps {
  summaries: TestCaseSummaryItem[];
  onSummarySelect: (summary: TestCaseSummaryItem) => void;
  onGenerateCode: () => void;
  selectedSummary: TestCaseSummaryItem | null;
  isGenerating: boolean;
}

const getComplexityColor = (complexity: string) => {
  switch (complexity) {
    case 'Low':
      return 'text-green-400 bg-green-900/20 border-green-800';
    case 'Medium':
      return 'text-yellow-400 bg-yellow-900/20 border-yellow-800';
    case 'High':
      return 'text-red-400 bg-red-900/20 border-red-800';
    default:
      return 'text-gray-400 bg-gray-900/20 border-gray-800';
  }
};

const getComplexityIcon = (complexity: string) => {
  switch (complexity) {
    case 'Low':
      return <CheckCircle className="w-4 h-4" />;
    case 'Medium':
      return <Code className="w-4 h-4" />;
    case 'High':
      return <Zap className="w-4 h-4" />;
    default:
      return <Code className="w-4 h-4" />;
  }
};

export const TestCaseSummary: React.FC<TestCaseSummaryProps> = ({
  summaries,
  onSummarySelect,
  onGenerateCode,
  selectedSummary,
  isGenerating
}) => {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {summaries.map((summary) => (
          <div
            key={summary.id}
            className={`bg-gray-800 rounded-lg p-6 border transition-all cursor-pointer hover:shadow-lg ${
              selectedSummary?.id === summary.id
                ? 'border-blue-500 bg-blue-900/10'
                : 'border-gray-700 hover:border-gray-600'
            }`}
            onClick={() => onSummarySelect(summary)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2">{summary.title}</h3>
                <p className="text-gray-300 leading-relaxed">{summary.description}</p>
              </div>
              
              {selectedSummary?.id === summary.id && (
                <div className="ml-4">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center text-sm text-gray-400">
                  <Code className="w-4 h-4 mr-1" />
                  <span>{summary.framework}</span>
                </div>
                
                <div className="flex items-center text-sm text-gray-400">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>{summary.estimatedTime}</span>
                </div>
                
                <div className={`flex items-center text-sm px-2 py-1 rounded-full border ${getComplexityColor(summary.complexity)}`}>
                  {getComplexityIcon(summary.complexity)}
                  <span className="ml-1">{summary.complexity}</span>
                </div>
              </div>
              
              <div className="text-sm text-gray-400">
                {summary.files.length} file{summary.files.length !== 1 ? 's' : ''}
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="flex flex-wrap gap-2">
                {summary.files.slice(0, 3).map((file, index) => (
                  <span
                    key={index}
                    className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded"
                  >
                    {file}
                  </span>
                ))}
                {summary.files.length > 3 && (
                  <span className="text-xs text-gray-400">
                    +{summary.files.length - 3} more
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {selectedSummary && (
        <div className="bg-gray-800 rounded-lg p-6 border border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-blue-400 mb-2">Selected Test Case</h3>
              <p className="text-gray-300">{selectedSummary.title}</p>
            </div>
            
            <button
              onClick={onGenerateCode}
              disabled={isGenerating}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 rounded-lg font-semibold transition-colors flex items-center"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generating Code...
                </>
              ) : (
                <>
                  Generate Test Code
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};