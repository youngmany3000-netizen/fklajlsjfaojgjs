export interface ShardData {
  id: string;
  imageUrl: string;
  timestamp: number;
  analysis?: AnalysisResult;
  position: [number, number, number]; // 3D position
  rotation: [number, number, number]; // 3D rotation
  scale: [number, number, number];
}

export interface AnalysisResult {
  period: string; // e.g., Neolithic, Iron Age
  culture: string; // e.g., Tapenkeng, Beinan
  estimatedVessel: string; // e.g., Jar, Bowl
  confidence: number;
  description: string;
  matchId?: string; // Mock DB match ID
}

export enum AppMode {
  SCAN = 'SCAN',
  ANALYZE = 'ANALYZE',
  ASSEMBLE = 'ASSEMBLE',
  DATABASE = 'DATABASE'
}

export interface DatabaseMatch {
  id: string;
  name: string;
  period: string;
  similarity: number;
  imageUrl: string;
}