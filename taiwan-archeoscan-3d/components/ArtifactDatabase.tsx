import React from 'react';
import { DatabaseMatch } from '../types';
import { ArrowLeft, ExternalLink } from 'lucide-react';

interface ArtifactDatabaseProps {
  onClose: () => void;
  matches: DatabaseMatch[];
}

// Mock data for display
const MOCK_MATCHES: DatabaseMatch[] = [
  {
    id: 'db-001',
    name: '大坌坑式繩紋陶罐',
    period: '新石器時代早期',
    similarity: 88,
    imageUrl: 'https://picsum.photos/id/111/300/300'
  },
  {
    id: 'db-002',
    name: '卑南文化雙把陶壺',
    period: '新石器時代晚期',
    similarity: 65,
    imageUrl: 'https://picsum.photos/id/222/300/300'
  },
  {
    id: 'db-003',
    name: '十三行幾何印紋陶',
    period: '鐵器時代',
    similarity: 42,
    imageUrl: 'https://picsum.photos/id/333/300/300'
  }
];

const ArtifactDatabase: React.FC<ArtifactDatabaseProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-gray-900 flex flex-col animate-slide-up">
      <div className="bg-gray-800 p-4 shadow-lg border-b border-gray-700 flex items-center gap-4">
        <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-full text-white">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold text-white">考古文物資料庫比對</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <p className="text-gray-400 text-sm mb-4">根據您的 3D 重組模型與紋飾分析，系統找到以下相似文物：</p>
        
        {MOCK_MATCHES.map(match => (
          <div key={match.id} className="bg-gray-800 border border-gray-700 rounded-lg p-4 flex gap-4 hover:border-amber-500 transition-colors cursor-pointer group">
            <div className="w-24 h-24 bg-gray-900 rounded-md overflow-hidden flex-shrink-0">
              <img src={match.imageUrl} alt={match.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-lg text-amber-500">{match.name}</h3>
                <span className={`px-2 py-1 rounded text-xs font-bold ${
                    match.similarity > 80 ? 'bg-green-900 text-green-300' : 
                    match.similarity > 50 ? 'bg-yellow-900 text-yellow-300' : 'bg-gray-700 text-gray-400'
                }`}>
                  相似度 {match.similarity}%
                </span>
              </div>
              <p className="text-gray-400 text-sm mt-1">{match.period}</p>
              <div className="mt-3 flex gap-2">
                <button className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" /> 查看數位典藏
                </button>
              </div>
            </div>
          </div>
        ))}

        <div className="bg-blue-900/20 border border-blue-800 p-4 rounded-lg mt-8">
          <h4 className="text-blue-400 font-bold mb-2">研究筆記</h4>
          <p className="text-sm text-blue-200">
            您的拼合結果顯示此器物可能具有圈足特徵，建議在掃描更多底部碎片後再次進行比對。
          </p>
        </div>
      </div>
    </div>
  );
};

export default ArtifactDatabase;