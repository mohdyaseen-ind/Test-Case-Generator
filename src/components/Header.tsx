import React from 'react';
import { Code2, Github as GitHub } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800 border-b border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Code2 className="w-8 h-8 text-blue-400 mr-3" />
            <h1 className="text-xl font-bold">TestGen AI</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <GitHub className="w-4 h-4 mr-2" />
              GitHub
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};