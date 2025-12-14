import React, { useState } from 'react';
import { AppMode, ShardData, AnalysisResult } from './types';
import Scanner from './components/Scanner';
import ShardAnalyzer from './components/ShardAnalyzer';
import Assembler from './components/Assembler';
import ArtifactDatabase from './components/ArtifactDatabase';
import { Scan, Box, Hammer, Menu } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.SCAN);
  const [shards, setShards] = useState<ShardData[]>([]);
  const [currentShardId, setCurrentShardId] = useState<string | null>(null);
  
  // Handlers
  const handleCapture = (imageUrl: string) => {
    const newShard: ShardData = {
      id: uuidv4(),
      imageUrl,
      timestamp: Date.now(),
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1]
    };
    setShards(prev => [...prev, newShard]);
    setCurrentShardId(newShard.id);
    setMode(AppMode.ANALYZE);
  };

  const handleAnalysisUpdate = (id: string, analysis: AnalysisResult) => {
    setShards(prev => prev.map(s => s.id === id ? { ...s, analysis } : s));
  };

  const confirmAnalysis = () => {
    setMode(AppMode.ASSEMBLE);
    setCurrentShardId(null);
  };

  const cancelAnalysis = () => {
    if (currentShardId) {
      setShards(prev => prev.filter(s => s.id !== currentShardId));
      setCurrentShardId(null);
    }
    setMode(AppMode.SCAN);
  };

  const currentShard = shards.find(s => s.id === currentShardId);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-900 overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-2">
           <Hammer className="w-5 h-5 text-amber-500" />
           <h1 className="font-bold text-lg text-white tracking-wide">ArcheoScan 3D</h1>
        </div>
        <div className="text-xs text-gray-400 bg-gray-900 px-2 py-1 rounded border border-gray-700">
           {mode === AppMode.SCAN && '掃描模式'}
           {mode === AppMode.ANALYZE && '分析模式'}
           {mode === AppMode.ASSEMBLE && '3D 拼接'}
           {mode === AppMode.DATABASE && '資料庫'}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative">
        {mode === AppMode.SCAN && (
          <Scanner onCapture={handleCapture} />
        )}
        
        {mode === AppMode.ANALYZE && currentShard && (
          <ShardAnalyzer 
            shard={currentShard} 
            onUpdate={handleAnalysisUpdate}
            onCancel={cancelAnalysis}
            onConfirm={confirmAnalysis}
          />
        )}

        {mode === AppMode.ASSEMBLE && (
          <Assembler 
            shards={shards} 
            onExport={() => alert('Export started...')} 
            onOpenDb={() => setMode(AppMode.DATABASE)}
          />
        )}

        {mode === AppMode.DATABASE && (
          <ArtifactDatabase 
             onClose={() => setMode(AppMode.ASSEMBLE)} 
             matches={[]} 
          />
        )}
      </main>

      {/* Bottom Navigation */}
      {mode !== AppMode.ANALYZE && mode !== AppMode.DATABASE && (
        <nav className="h-16 bg-gray-800 border-t border-gray-700 flex justify-around items-center z-10 pb-safe">
          <button 
            onClick={() => setMode(AppMode.SCAN)}
            className={`flex flex-col items-center gap-1 w-full h-full justify-center ${mode === AppMode.SCAN ? 'text-amber-500' : 'text-gray-400'}`}
          >
            <Scan className="w-6 h-6" />
            <span className="text-[10px]">掃描</span>
          </button>
          
          <button 
            onClick={() => setMode(AppMode.ASSEMBLE)}
            className={`flex flex-col items-center gap-1 w-full h-full justify-center ${mode === AppMode.ASSEMBLE ? 'text-amber-500' : 'text-gray-400'}`}
          >
            <Box className="w-6 h-6" />
            <span className="text-[10px]">拼接工作台</span>
            {shards.length > 0 && (
              <span className="absolute top-2 ml-4 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                {shards.length}
              </span>
            )}
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;