import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/engine';
import { CanvasRenderer } from './game/renderer';
import { WIDTH, HEIGHT } from './game/constants';
import { Play, RotateCcw, Volume2, VolumeX, Sparkles, Wand2, Shield, Heart, ArrowRight } from 'lucide-react';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<'MENU' | 'PLAYING' | 'GAMEOVER' | 'LEVEL_COMPLETED' | 'WORLD_COMPLETED' | 'GAME_WON' | 'PAUSED'>('MENU');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [stats, setStats] = useState({ score: 0, coins: 0, lives: 3 });
  const [currentWorld, setCurrentWorld] = useState(1);
  const [biomeName, setBiomeName] = useState('');

  useEffect(() => {
    const engine = new GameEngine();
    engineRef.current = engine;

    const handleResize = () => {
      if (containerRef.current && canvasRef.current && engineRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const aspect = rect.width / rect.height;
          const vHeight = HEIGHT;
          const vWidth = Math.max(480, Math.round(vHeight * aspect));
          
          canvasRef.current.width = vWidth;
          canvasRef.current.height = vHeight;
          engineRef.current.setViewportSize(vWidth, vHeight);
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      engine.keys[e.code] = true;
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (engine.state === 'PLAYING') {
          engine.state = 'PAUSED';
          setGameState('PAUSED');
        } else if (engine.state === 'PAUSED') {
          engine.state = 'PLAYING';
          setGameState('PLAYING');
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      engine.keys[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const dt = currentTime - lastTime;
      lastTime = currentTime;

      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          const renderer = new CanvasRenderer(ctx);
          engine.update(dt);

          renderer.drawParallaxBackground(engine);
          renderer.drawDecorations(engine);
          renderer.drawTiles(engine);
          renderer.drawEntities(engine);
          renderer.drawPlayer(engine);
          renderer.drawParticles(engine);
          renderer.drawHUD(engine);

          if (engine.state !== gameState) {
            setGameState(engine.state);
          }
          setStats({ ...engine.stats });
          setCurrentWorld(engine.world);
          const biome = engine.getCurrentBiome();
          if (biome) setBiomeName(biome.name);
        }
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleStartGame = () => {
    if (engineRef.current) {
      if (soundEnabled) engineRef.current.audio.init();
      engineRef.current.startGame();
      setGameState('PLAYING');
    }
  };

  const handleNextLevel = () => {
    if (engineRef.current) {
      engineRef.current.nextLevel();
      setGameState('PLAYING');
    }
  };

  const toggleSound = () => {
    setSoundEnabled(!soundEnabled);
    if (engineRef.current) {
      engineRef.current.audio.initialized = !soundEnabled;
    }
  };

  // Touch control handlers
  const handleTouchStart = (key: string) => {
    if (engineRef.current) {
      engineRef.current.keys[key] = true;
      if (soundEnabled) engineRef.current.audio.init();
    }
  };

  const handleTouchEnd = (key: string) => {
    if (engineRef.current) {
      engineRef.current.keys[key] = false;
    }
  };

  return (
    <div className="w-screen h-screen bg-slate-950 text-slate-100 flex flex-col p-2 md:p-4 font-sans select-none overflow-hidden">
      {/* Title Bar */}
      <div className="w-full flex items-center justify-between px-2 py-1 md:px-4 md:py-2 mb-1 shrink-0">
        <div className="flex items-center gap-2">
          <Wand2 className="w-5 h-5 md:w-7 md:h-7 text-purple-400 animate-pulse" />
          <h1 className="text-lg md:text-2xl font-black tracking-wider bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">
            BRUJITA AETHERIA
          </h1>
        </div>
        <div className="flex items-center gap-2 md:gap-4 text-xs font-semibold text-purple-200">
          <button
            onClick={toggleSound}
            className="flex items-center gap-1.5 px-2.5 py-1 md:px-3 md:py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-purple-500/50 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            <span>{soundEnabled ? 'Sonido ON' : 'Sonido OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Canvas Container */}
      <div ref={containerRef} className="relative w-full flex-1 min-h-0 bg-black rounded-xl overflow-hidden shadow-2xl border border-purple-900/50 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={WIDTH}
          height={HEIGHT}
          className="w-full h-full block image-rendering-pixelated object-fill"
        />

        {/* Start Overlay */}
        {gameState === 'MENU' && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <Sparkles className="w-12 h-12 text-purple-400 mb-3 animate-bounce" />
            <h2 className="text-3xl font-extrabold text-white mb-2">Aventura Mística</h2>
            <p className="text-sm text-slate-300 max-w-md mb-6 leading-relaxed">
              Explora mundos procedurales con Aetheria, domina hechizos mágicos, esquiva trampas y derrota a las sombras.
            </p>

            <button
              onClick={handleStartGame}
              className="group flex items-center gap-3 px-8 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg shadow-lg shadow-purple-600/30 hover:shadow-purple-600/50 hover:scale-105 active:scale-95 transition-all"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>INICIAR RITUAL</span>
            </button>

            <div className="mt-8 grid grid-cols-2 gap-4 text-xs text-slate-400 max-w-xs text-left bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              <div><span className="text-purple-400 font-bold">← →</span> Moverse</div>
              <div><span className="text-purple-400 font-bold">↑</span> Salta / Flota</div>
              <div><span className="text-purple-400 font-bold">↓</span> Entrar / Entrar Cald.</div>
              <div><span className="text-purple-400 font-bold">Espacio</span> Hechizo</div>
            </div>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameState === 'GAMEOVER' && (
          <div className="absolute inset-0 bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-full bg-red-900/50 border border-red-500/50 flex items-center justify-center mb-4">
              <Shield className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-4xl font-black text-red-400 mb-2">RITUAL FALLIDO</h2>
            <p className="text-slate-300 mb-6 text-sm">Tu energía mágica se ha agotado en las sombras.</p>
            <div className="bg-slate-900/80 px-6 py-3 rounded-xl border border-red-900/50 mb-6 text-sm flex gap-6">
              <div><span className="text-slate-400 block text-xs">Magia Total</span><span className="font-bold text-amber-400 text-lg">{stats.score}</span></div>
              <div><span className="text-slate-400 block text-xs">Mundo Alcanzado</span><span className="font-bold text-purple-400 text-lg">{currentWorld}</span></div>
            </div>
            <button
              onClick={handleStartGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 text-white font-bold shadow-lg shadow-red-600/30 hover:bg-red-500 active:scale-95 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
              <span>REINTENTAR</span>
            </button>
          </div>
        )}

        {/* Level / World Completed */}
        {(gameState === 'LEVEL_COMPLETED' || gameState === 'WORLD_COMPLETED' || gameState === 'GAME_WON') && (
          <div className="absolute inset-0 bg-purple-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <Sparkles className="w-12 h-12 text-amber-300 mb-3 animate-spin" />
            <h2 className="text-3xl font-black text-amber-300 mb-2">
              {gameState === 'GAME_WON' ? '¡VICTORIA ABSOLUTA!' : '¡MUNDO SUPERADO!'}
            </h2>
            <p className="text-slate-200 text-sm mb-6 max-w-sm">
              Has canalizado el poder de la zona <span className="text-purple-300 font-bold">{biomeName}</span>.
            </p>
            <button
              onClick={handleNextLevel}
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-purple-600 text-white font-bold text-lg shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <span>CONTINUAR</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Paused */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-20">
            <h2 className="text-3xl font-extrabold text-white mb-4">PAUSA</h2>
            <button
              onClick={() => {
                if (engineRef.current) {
                  engineRef.current.state = 'PLAYING';
                  setGameState('PLAYING');
                }
              }}
              className="px-6 py-2.5 rounded-lg bg-purple-600 text-white font-bold hover:bg-purple-500 transition-colors"
            >
              REANUDAR
            </button>
          </div>
        )}

        {/* Floating Mobile Touch Controls Overlay */}
        <div className="absolute inset-x-0 bottom-3 px-3 flex items-end justify-between pointer-events-none md:hidden z-10 select-none">
          {/* Left: D-Pad */}
          <div className="flex gap-1.5 items-center pointer-events-auto bg-slate-950/50 backdrop-blur-md p-2 rounded-2xl border border-purple-500/30 shadow-2xl">
            <button
              onMouseDown={() => handleTouchStart('ArrowLeft')}
              onMouseUp={() => handleTouchEnd('ArrowLeft')}
              onTouchStart={(e) => { e.preventDefault(); handleTouchStart('ArrowLeft'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('ArrowLeft'); }}
              className="w-12 h-12 bg-slate-900/90 border border-slate-700/80 active:bg-purple-600/80 rounded-xl flex items-center justify-center text-lg font-bold text-slate-100 shadow-md active:scale-95 transition-transform"
            >
              ←
            </button>
            <div className="flex flex-col gap-1.5">
              <button
                onMouseDown={() => handleTouchStart('ArrowUp')}
                onMouseUp={() => handleTouchEnd('ArrowUp')}
                onTouchStart={(e) => { e.preventDefault(); handleTouchStart('ArrowUp'); }}
                onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('ArrowUp'); }}
                className="w-12 h-12 bg-slate-900/90 border border-slate-700/80 active:bg-purple-600/80 rounded-xl flex items-center justify-center text-lg font-bold text-slate-100 shadow-md active:scale-95 transition-transform"
              >
                ↑
              </button>
              <button
                onMouseDown={() => handleTouchStart('ArrowDown')}
                onMouseUp={() => handleTouchEnd('ArrowDown')}
                onTouchStart={(e) => { e.preventDefault(); handleTouchStart('ArrowDown'); }}
                onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('ArrowDown'); }}
                className="w-12 h-12 bg-slate-900/90 border border-slate-700/80 active:bg-purple-600/80 rounded-xl flex items-center justify-center text-lg font-bold text-slate-100 shadow-md active:scale-95 transition-transform"
              >
                ↓
              </button>
            </div>
            <button
              onMouseDown={() => handleTouchStart('ArrowRight')}
              onMouseUp={() => handleTouchEnd('ArrowRight')}
              onTouchStart={(e) => { e.preventDefault(); handleTouchStart('ArrowRight'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('ArrowRight'); }}
              className="w-12 h-12 bg-slate-900/90 border border-slate-700/80 active:bg-purple-600/80 rounded-xl flex items-center justify-center text-lg font-bold text-slate-100 shadow-md active:scale-95 transition-transform"
            >
              →
            </button>
          </div>

          {/* Right: Action Buttons */}
          <div className="flex gap-2 items-center pointer-events-auto bg-slate-950/50 backdrop-blur-md p-2 rounded-2xl border border-purple-500/30 shadow-2xl">
            <button
              onMouseDown={() => handleTouchStart('ShiftLeft')}
              onMouseUp={() => handleTouchEnd('ShiftLeft')}
              onTouchStart={(e) => { e.preventDefault(); handleTouchStart('ShiftLeft'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('ShiftLeft'); }}
              className="w-14 h-14 bg-pink-950/80 border border-pink-700/60 active:bg-pink-600 rounded-xl flex items-center justify-center text-[10px] font-black text-pink-200 shadow-md active:scale-95 transition-transform"
            >
              CORRER
            </button>
            <button
              onMouseDown={() => handleTouchStart('Space')}
              onMouseUp={() => handleTouchEnd('Space')}
              onTouchStart={(e) => { e.preventDefault(); handleTouchStart('Space'); }}
              onTouchEnd={(e) => { e.preventDefault(); handleTouchEnd('Space'); }}
              className="w-14 h-14 bg-purple-950/90 border border-purple-600/70 active:bg-purple-600 rounded-xl flex items-center justify-center text-[10px] font-black text-purple-100 shadow-md active:scale-95 transition-transform"
            >
              HECHIZO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
