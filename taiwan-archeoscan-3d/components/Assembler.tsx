import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, TransformControls, Grid, Stage, Edges } from '@react-three/drei';
import * as THREE from 'three';
import { ShardData } from '../types';
import { Download, Box, Database, RotateCcw } from 'lucide-react';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter';

interface ShardMeshProps {
  data: ShardData;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (pos: [number, number, number], rot: [number, number, number]) => void;
}

// Component to render an individual shard in 3D
const ShardMesh: React.FC<ShardMeshProps> = ({ 
  data, 
  isSelected, 
  onSelect, 
  onChange 
}) => {
  const texture = useLoader(THREE.TextureLoader, data.imageUrl);
  
  // Create a curved geometry to simulate a pottery shard
  // Using high segment count (64) to act as a "smooth modifier" for the curvature
  const geometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(2, 2, 3, 64, 1, true, 0, Math.PI / 3); 
    geo.rotateZ(Math.PI / 2); // Lay flat-ish
    geo.scale(1, 0.2, 1); // Flatten it out to look like a shard
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <>
      {isSelected ? (
        <TransformControls 
          mode="translate" 
          onMouseUp={(e) => {
             // In a real implementation, we would sync state back to parent here
             // e.target.object contains the modified position/rotation
             if (e && e.target && e.target.object) {
                const o = e.target.object;
                onChange([o.position.x, o.position.y, o.position.z], [o.rotation.x, o.rotation.y, o.rotation.z]);
             }
          }}
        >
           <mesh 
             geometry={geometry} 
             onClick={(e) => { e.stopPropagation(); onSelect(); }}
             position={data.position}
             rotation={data.rotation}
           >
            <meshStandardMaterial 
              map={texture} 
              side={THREE.DoubleSide} 
              roughness={0.8}
              bumpMap={texture}
              bumpScale={0.05}
            />
            {/* Edge highlighter acting as a visual modifier for edges */}
            <Edges threshold={15} color="#fbbf24" linewidth={2} />
          </mesh>
        </TransformControls>
      ) : (
        <mesh 
          geometry={geometry} 
          onClick={(e) => { e.stopPropagation(); onSelect(); }}
          position={data.position}
          rotation={data.rotation}
        >
          <meshStandardMaterial 
            map={texture} 
            side={THREE.DoubleSide} 
            roughness={0.8}
            bumpMap={texture}
            bumpScale={0.05}
          />
        </mesh>
      )}
    </>
  );
};

interface AssemblerProps {
  shards: ShardData[];
  onExport: () => void;
  onOpenDb: () => void;
}

const Assembler: React.FC<AssemblerProps> = ({ shards, onExport, onOpenDb }) => {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const sceneRef = useRef<THREE.Group>(null);

  const handleExport = () => {
    if (!sceneRef.current) return;
    const exporter = new OBJExporter();
    const result = exporter.parse(sceneRef.current);
    const blob = new Blob([result], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'restored-pottery.obj';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative w-full h-full bg-gray-900">
      {/* 3D Canvas */}
      <Canvas shadows camera={{ position: [5, 5, 5], fov: 50 }}>
        <color attach="background" args={['#111827']} />
        <Suspense fallback={null}>
          <Stage environment="city" intensity={0.5}>
            <group ref={sceneRef}>
              {shards.map((shard) => (
                <ShardMesh 
                  key={shard.id} 
                  data={shard} 
                  isSelected={selectedId === shard.id}
                  onSelect={() => setSelectedId(shard.id)}
                  onChange={(pos, rot) => {
                      // Update local state or parent state ref
                      shard.position = pos;
                      shard.rotation = rot;
                  }}
                />
              ))}
              {shards.length === 0 && (
                 <mesh position={[0,0,0]} rotation={[-Math.PI/2, 0, 0]}>
                    <planeGeometry args={[5, 5]} />
                    <meshStandardMaterial color="#374151" wireframe />
                 </mesh>
              )}
            </group>
          </Stage>
          <Grid renderOrder={-1} position={[0, -1, 0]} infiniteGrid sectionColor={[1, 1, 1]} sectionSize={1} fadeDistance={30} />
          <OrbitControls makeDefault />
        </Suspense>
      </Canvas>

      {/* Overlay UI */}
      <div className="absolute top-4 left-4 pointer-events-none">
        <h2 className="text-white text-lg font-bold drop-shadow-md">3D 修復工作台</h2>
        <p className="text-gray-400 text-sm">點擊陶片進行移動/旋轉組合</p>
      </div>

      <div className="absolute top-4 right-4 flex flex-col gap-2">
         <button 
          onClick={onOpenDb}
          className="bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-full shadow-lg transition-transform hover:scale-105"
          title="Match Database"
        >
          <Database className="w-5 h-5" />
        </button>
      </div>

      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 pointer-events-none">
        <button 
          onClick={handleExport}
          className="pointer-events-auto bg-amber-600 hover:bg-amber-500 text-white px-6 py-3 rounded-full shadow-lg font-bold flex items-center gap-2 transition-transform active:scale-95"
        >
          <Download className="w-5 h-5" />
          輸出 3D 檔案 (.obj)
        </button>
        <button 
          className="pointer-events-auto bg-gray-700 hover:bg-gray-600 text-white px-4 py-3 rounded-full shadow-lg font-bold flex items-center gap-2"
          onClick={() => setSelectedId(null)}
        >
          <RotateCcw className="w-4 h-4" /> 重置選取
        </button>
      </div>

      {shards.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-gray-800/80 p-6 rounded-xl text-center backdrop-blur-sm border border-gray-700">
                <Box className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                <p className="text-gray-300">目前沒有陶片。<br/>請先切換到掃描模式加入陶片。</p>
            </div>
        </div>
      )}
    </div>
  );
};

export default Assembler;