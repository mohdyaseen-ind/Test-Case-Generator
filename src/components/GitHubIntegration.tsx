import React, { useState, useEffect } from 'react';
import { Repository } from '../App';
import { Github as GitHub, Key, Search, Star, GitBranch, ExternalLink } from 'lucide-react';

interface GitHubIntegrationProps {
  onTokenSet: (token: string) => void;
  onRepoSelect: (repo: Repository) => void;
  token: string;
}

export const GitHubIntegration: React.FC<GitHubIntegrationProps> = ({
  onTokenSet,
  onRepoSelect,
  token
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('https://api.github.com/user/repos?per_page=50&sort=updated', {
        headers: {
          'Authorization': `token ${tokenInput}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Invalid token or API error');
      }
      
      const repos = await response.json();
      setRepositories(repos);
      onTokenSet(tokenInput);
    } catch (err) {
      setError('Failed to authenticate with GitHub. Please check your token.');
      setRepositories([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredRepos = repositories.filter(repo =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    repo.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!token) {
    return (
      <div className="bg-gray-800 rounded-lg p-8">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-6">
            <GitHub className="w-16 h-16 text-blue-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Connect to GitHub</h2>
            <p className="text-gray-400">
              Enter your GitHub personal access token to get started
            </p>
          </div>
          
          <form onSubmit={handleTokenSubmit} className="space-y-4">
            <div>
              <label htmlFor="token" className="block text-sm font-medium text-gray-300 mb-2">
                GitHub Personal Access Token
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  id="token"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            
            {error && (
              <div className="text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg p-3">
                {error}
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 rounded-lg font-semibold transition-colors"
            >
              {loading ? 'Connecting...' : 'Connect to GitHub'}
            </button>
          </form>
          
          <div className="mt-6 p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
            <h3 className="font-semibold text-blue-400 mb-2">How to get a GitHub token:</h3>
            <ol className="text-sm text-gray-300 space-y-1">
              <li>1. Go to GitHub Settings → Developer settings</li>
              <li>2. Click "Personal access tokens" → "Tokens (classic)"</li>
              <li>3. Generate new token with "repo" scope</li>
              <li>4. Copy and paste the token above</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Select Repository</h2>
        <div className="text-sm text-gray-400">
          {repositories.length} repositories found
        </div>
      </div>
      
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search repositories..."
            className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>
      
      <div className="grid gap-4 max-h-96 overflow-y-auto">
        {filteredRepos.map((repo) => (
          <div
            key={repo.id}
            className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors cursor-pointer border border-gray-600 hover:border-blue-500"
            onClick={() => onRepoSelect(repo)}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <GitBranch className="w-4 h-4 text-gray-400 mr-2" />
                  <h3 className="font-semibold text-blue-400">{repo.name}</h3>
                </div>
                <p className="text-sm text-gray-300 mb-2">{repo.full_name}</p>
                <div className="flex items-center space-x-4 text-xs text-gray-400">
                  <span>Default: {repo.default_branch}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Star className="w-4 h-4 text-gray-400" />
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1 hover:bg-gray-600 rounded"
                >
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {filteredRepos.length === 0 && searchQuery && (
        <div className="text-center py-8 text-gray-400">
          No repositories found matching "{searchQuery}"
        </div>
      )}
    </div>
  );
};