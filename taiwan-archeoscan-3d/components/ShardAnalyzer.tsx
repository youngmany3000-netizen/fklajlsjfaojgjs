import React, { useState, useEffect } from 'react';
import { ShardData, AnalysisResult } from '../types';
import { identifyShard } from '../services/geminiService';
import { Loader2, CheckCircle, AlertCircle, Save } from 'lucide-react';

interface ShardAnalyzerProps {
  shard: ShardData;
  onUpdate: (id: string, analysis: AnalysisResult) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

const ShardAnalyzer: React.FC<ShardAnalyzerProps> = ({ shard, onUpdate, onCancel, onConfirm }) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Auto-analyze on mount if not already analyzed
    if (!shard.analysis) {
      performAnalysis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const performAnalysis = async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const result = await identifyShard(shard.imageUrl);
      onUpdate(shard.id, result);
    } catch (err) {
      setError("分析失敗，請稍後重試。");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white p-4 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4 flex items-center">
        <span className="bg-amber-600 w-2 h-6 mr-2 rounded"></span>
        陶片 AI 分析
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Image Preview */}
        <div className="flex flex-col gap-2">
           <div className="relative aspect-square w-full rounded-lg overflow-hidden border border-gray-700 bg-black">
            <img src={shard.imageUrl} alt="Captured Shard" className="w-full h-full object-contain" />
          </div>
          <button 
             onClick={onCancel}
             className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm text-gray-200"
          >
            重新拍攝
          </button>
        </div>

        {/* Analysis Results */}
        <div className="bg-gray-800 rounded-lg p-4 space-y-4">
          {analyzing ? (
            <div className="flex flex-col items-center justify-center h-64 text-amber-400">
              <Loader2 className="w-10 h-10 animate-spin mb-4" />
              <p>Gemini 正在分析紋飾與特徵...</p>
            </div>
          ) : error ? (
            <div className="text-red-400 flex flex-col items-center p-8">
              <AlertCircle className="w-8 h-8 mb-2" />
              <p>{error}</p>
              <button 
                onClick={performAnalysis}
                className="mt-4 px-4 py-2 bg-red-900/50 border border-red-700 rounded hover:bg-red-900"
              >
                重試
              </button>
            </div>
          ) : shard.analysis ? (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-gray-700 pb-2">
                <label className="text-xs text-gray-400">歷史時期</label>
                <div className="text-xl font-bold text-amber-500">{shard.analysis.period}</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400">文化類型</label>
                  <div className="font-semibold">{shard.analysis.culture}</div>
                </div>
                <div>
                  <label className="text-xs text-gray-400">推測器型</label>
                  <div className="font-semibold">{shard.analysis.estimatedVessel}</div>
                </div>
              </div>

              <div className="bg-gray-700/50 p-3 rounded text-sm text-gray-300">
                {shard.analysis.description}
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>AI 信心指數: {shard.analysis.confidence}%</span>
              </div>

              <button 
                onClick={onConfirm}
                className="w-full mt-4 py-3 bg-green-600 hover:bg-green-500 rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-900/20"
              >
                <Save className="w-5 h-5" /> 儲存並進行 3D 拼接
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ShardAnalyzer;