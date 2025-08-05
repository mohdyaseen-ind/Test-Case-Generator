import React, { useState, useEffect } from 'react';
import { Repository, FileItem } from '../App';
import { File, Folder, FolderOpen, Check, Code2, FileText } from 'lucide-react';

interface FileExplorerProps {
  repository: Repository;
  token: string;
  onFilesSelect: (files: FileItem[]) => void;
  selectedFiles: FileItem[];
}

interface TreeNode extends FileItem {
  children?: TreeNode[];
  expanded?: boolean;
}

const getFileIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
      return <Code2 className="w-4 h-4 text-yellow-400" />;
    case 'py':
      return <Code2 className="w-4 h-4 text-blue-400" />;
    case 'java':
      return <Code2 className="w-4 h-4 text-red-400" />;
    case 'css':
    case 'scss':
    case 'sass':
      return <Code2 className="w-4 h-4 text-pink-400" />;
    case 'html':
      return <Code2 className="w-4 h-4 text-orange-400" />;
    case 'json':
      return <FileText className="w-4 h-4 text-green-400" />;
    case 'md':
      return <FileText className="w-4 h-4 text-blue-300" />;
    default:
      return <File className="w-4 h-4 text-gray-400" />;
  }
};

const isCodeFile = (filename: string): boolean => {
  const codeExtensions = ['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'cpp', 'c', 'cs', 'php', 'rb', 'go', 'rs'];
  const ext = filename.split('.').pop()?.toLowerCase();
  return ext ? codeExtensions.includes(ext) : false;
};

export const FileExplorer: React.FC<FileExplorerProps> = ({
  repository,
  token,
  onFilesSelect,
  selectedFiles
}) => {
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRepositoryContents();
  }, [repository]);

  const fetchRepositoryContents = async (path = '') => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://api.github.com/repos/${repository.full_name}/contents/${path}`,
        {
          headers: {
            'Authorization': `token ${token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch repository contents');
      }

      const contents = await response.json();
      
      if (path === '') {
        // Initial load - build tree structure
        const tree = await buildTreeStructure(contents);
        setTreeData(tree);
      }
    } catch (err) {
      setError('Failed to load repository contents');
    } finally {
      setLoading(false);
    }
  };

  const buildTreeStructure = async (contents: any[]): Promise<TreeNode[]> => {
    const tree: TreeNode[] = [];
    
    for (const item of contents) {
      const node: TreeNode = {
        name: item.name,
        path: item.path,
        type: item.type === 'dir' ? 'dir' : 'file',
        sha: item.sha,
        expanded: false
      };
      
      if (item.type === 'dir') {
        // For directories, we'll load children on demand
        node.children = [];
      }
      
      tree.push(node);
    }
    
    return tree.sort((a, b) => {
      // Sort directories first, then files
      if (a.type === 'dir' && b.type === 'file') return -1;
      if (a.type === 'file' && b.type === 'dir') return 1;
      return a.name.localeCompare(b.name);
    });
  };

  const loadDirectoryContents = async (node: TreeNode): Promise<TreeNode[]> => {
    try {
      const response = await fetch(
        `https://api.github.com/repos/${repository.full_name}/contents/${node.path}`,
        {
          headers: {
            'Authorization': `token ${token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch directory contents');
      }

      const contents = await response.json();
      return buildTreeStructure(contents);
    } catch (err) {
      console.error('Error loading directory:', err);
      return [];
    }
  };

  const toggleDirectory = async (targetPath: string) => {
    const updateTree = async (nodes: TreeNode[]): Promise<TreeNode[]> => {
      return Promise.all(nodes.map(async (node) => {
        if (node.path === targetPath && node.type === 'dir') {
          if (!node.expanded && (!node.children || node.children.length === 0)) {
            // Load children for the first time
            node.children = await loadDirectoryContents(node);
          }
          return { ...node, expanded: !node.expanded };
        } else if (node.children) {
          return { ...node, children: await updateTree(node.children) };
        }
        return node;
      }));
    };

    const updatedTree = await updateTree(treeData);
    setTreeData(updatedTree);
  };

  const handleFileSelect = (file: FileItem) => {
    if (!isCodeFile(file.name)) return;
    
    const isSelected = selectedFiles.some(f => f.path === file.path);
    let newSelection: FileItem[];
    
    if (isSelected) {
      newSelection = selectedFiles.filter(f => f.path !== file.path);
    } else {
      newSelection = [...selectedFiles, file];
    }
    
    onFilesSelect(newSelection);
  };

  const renderTree = (nodes: TreeNode[], depth = 0) => {
    return nodes.map((node) => (
      <div key={node.path}>
        <div
          className={`flex items-center py-2 px-2 hover:bg-gray-700 rounded cursor-pointer transition-colors ${
            selectedFiles.some(f => f.path === node.path) ? 'bg-blue-900/30 border-l-2 border-blue-400' : ''
          }`}
          style={{ paddingLeft: `${depth * 20 + 8}px` }}
          onClick={() => node.type === 'dir' ? toggleDirectory(node.path) : handleFileSelect(node)}
        >
          <div className="flex items-center flex-1">
            {node.type === 'dir' ? (
              node.expanded ? (
                <FolderOpen className="w-4 h-4 text-blue-400 mr-2" />
              ) : (
                <Folder className="w-4 h-4 text-blue-400 mr-2" />
              )
            ) : (
              getFileIcon(node.name)
            )}
            <span className={`text-sm ${isCodeFile(node.name) ? 'text-white' : 'text-gray-400'} mr-2`}>
              {node.name}
            </span>
            {node.type === 'file' && isCodeFile(node.name) && (
              <span className="text-xs text-green-400 bg-green-900/20 px-2 py-1 rounded">
                Testable
              </span>
            )}
          </div>
          
          {node.type === 'file' && selectedFiles.some(f => f.path === node.path) && (
            <Check className="w-4 h-4 text-green-400" />
          )}
        </div>
        
        {node.type === 'dir' && node.expanded && node.children && (
          <div>
            {renderTree(node.children, depth + 1)}
          </div>
        )}
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          <span className="ml-3 text-gray-400">Loading repository contents...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-800 rounded-lg p-6">
        <div className="text-center py-12 text-red-400">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Repository Files</h3>
        {selectedFiles.length > 0 && (
          <span className="text-sm text-blue-400 bg-blue-900/20 px-3 py-1 rounded-full">
            {selectedFiles.length} files selected
          </span>
        )}
      </div>
      
      <div className="max-h-96 overflow-y-auto border border-gray-700 rounded-lg">
        {renderTree(treeData)}
      </div>
      
      {selectedFiles.length > 0 && (
        <div className="mt-4 p-4 bg-gray-700 rounded-lg">
          <h4 className="text-sm font-semibold text-gray-300 mb-2">Selected Files:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedFiles.map((file) => (
              <span
                key={file.path}
                className="text-xs bg-blue-900/30 text-blue-300 px-2 py-1 rounded flex items-center"
              >
                {getFileIcon(file.name)}
                <span className="ml-1">{file.name}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};