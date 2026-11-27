import React, { Suspense, useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Scene3D } from './Scene3D';
import { Theme3DConfig } from '../../types';
import { RotateCcw, Maximize2, Minimize2, Eye, SunMedium } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Studio3DCanvasProps {
  config: Theme3DConfig;
  onUpdateConfig?: (updated: Partial<Theme3DConfig>) => void;
  readOnly?: boolean;
}

export const Studio3DCanvas: React.FC<Studio3DCanvasProps> = ({
  config,
  onUpdateConfig,
  readOnly = false,
}) => {
  const { t } = useTranslation();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-3xl overflow-hidden shadow-2xl border-2 border-planova-brown/20 bg-gradient-to-b from-[#1C1613] via-[#2A1E17] to-[#120D0A] ${
        isFullscreen ? 'h-screen w-screen rounded-none border-none' : 'h-[520px]'
      }`}
    >
      {/* 3D Canvas Viewport */}
      <Canvas
        camera={{ position: [0, 5, 10], fov: 48 }}
        shadows
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <Suspense fallback={null}>
          <Scene3D config={config} />
          <OrbitControls
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={4}
            maxDistance={18}
            maxPolarAngle={Math.PI / 2 - 0.05} // Do not dip below ground
            dampingFactor={0.05}
          />
        </Suspense>
      </Canvas>

      {/* Top Floating Overlay Controls */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md text-white border border-white/10 pointer-events-auto">
          <Eye className="w-4 h-4 text-planova-rose animate-pulse" />
          <span className="text-xs font-semibold tracking-wide">
            Interactive 3D Studio
          </span>
          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-planova-olive/80 text-planova-brown-950 ml-1">
            Live
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={resetCamera}
            className="p-2 rounded-xl bg-black/60 backdrop-blur-md text-white hover:bg-planova-brown transition-colors border border-white/10 shadow-sm"
            title="Reset Camera View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-black/60 backdrop-blur-md text-white hover:bg-planova-brown transition-colors border border-white/10 shadow-sm"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Bottom Floating Quick Info & Lighting Slider */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row items-center justify-between gap-3 pointer-events-none">
        <div className="px-3.5 py-2 rounded-xl bg-black/70 backdrop-blur-md text-white text-xs border border-white/10 pointer-events-auto">
          <span className="text-white/60">Drag to rotate • Scroll to zoom • Right-click to pan</span>
        </div>

        {!readOnly && onUpdateConfig && (
          <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-black/70 backdrop-blur-md text-white text-xs border border-white/10 pointer-events-auto">
            <SunMedium className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-[11px] font-semibold">Intensity:</span>
            <input
              type="range"
              min="0.5"
              max="2.5"
              step="0.1"
              value={config.lightingIntensity}
              onChange={(e) =>
                onUpdateConfig({ lightingIntensity: parseFloat(e.target.value) })
              }
              className="w-24 accent-planova-rose cursor-pointer"
            />
            <span className="text-[11px] font-mono text-amber-300 w-8">
              {config.lightingIntensity.toFixed(1)}x
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
