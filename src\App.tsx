import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/engine';
import { HEIGHT, WIDTH, WORLD_COUNT } from './game/constants';
import { CanvasRenderer } from './game/renderer';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef(new GameEngine());
  const [gameState, setGameState] = useState<string>('MENU');
  const [showTutorial, setShowTutorial] = useState<boolean>(false);

  // Funciones auxiliares para controles táctiles
  const handleTouchStart = (code: string) => {
    engineRef.current.keys[code] = true;
  };
  const handleTouchEnd = (code: string) => {
    engineRef.current.keys[code] = false;
  };

  useEffect(() => {
    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const renderer = new CanvasRenderer(ctx);

    const onKeyDown = (e: KeyboardEvent) => { 
        engine.keys[e.code] = true;
        if (e.code === 'Enter') {
            engine.audio.init();
            if (engine.state === 'MENU' || engine.state === 'GAMEOVER' || engine.state === 'GAME_WON') {
                engine.startGame();
                setGameState('PLAYING');
            } else if (engine.state === 'LEVEL_COMPLETED' || engine.state === 'WORLD_COMPLETED') {
                engine.nextLevel();
                setGameState('PLAYING');
            }
        } else if (e.code === 'KeyP' || e.code === 'Escape') {
            if (engine.state === 'PLAYING') {
                engine.state = 'PAUSED';
                setGameState('PAUSED');
            } else if (engine.state === 'PAUSED') {
                engine.state = 'PLAYING';
                setGameState('PLAYING');
            }
        }
    };
    const onKeyUp = (e: KeyboardEvent) => { engine.keys[e.code] = false; };
    
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    
    let lastTime = performance.now();
    let rafId: number;

    const render = () => {
      if (engine.state === 'MENU') {
        // Draw Live Preview Stage in Menu Mode
        renderer.drawParallaxBackground(engine);
        renderer.drawDecorations(engine);

        // Preview Brujita Position & Animation
        const p = engine.player;
        p.x = WIDTH / 2 - p.w / 2;
        p.y = HEIGHT / 2 + 10;
        p.walkFrame += 0.04;
        p.vy = Math.sin(performance.now() / 350) * 2; // Gentle floating broom physics

        renderer.drawPlayer(engine);
        renderer.drawParticles(engine);
        return;
      }

      if (engine.state === 'GAMEOVER') {
        ctx.fillStyle = '#09090B';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#EF4444';
        ctx.font = 'bold 36px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('MAGIC POWER EXHAUSTED', WIDTH/2, HEIGHT/2 - 20);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '18px monospace';
        ctx.fillText('Press ENTER to Re-initialize Zone', WIDTH/2, HEIGHT/2 + 30);
        return;
      }
      
      if (engine.state === 'GAME_WON') {
        ctx.fillStyle = '#09090B';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ALL ASTRAL ZONES PURIFIED!', WIDTH/2, HEIGHT/2 - 20);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '18px monospace';
        ctx.fillText('Press ENTER to Restart Odyssey', WIDTH/2, HEIGHT/2 + 30);
        return;
      }

      if (engine.state === 'LEVEL_COMPLETED') {
        ctx.fillStyle = '#09090B';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 36px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`ZONE ${engine.world}-${engine.level} COMPLETED!`, WIDTH/2, HEIGHT/2 - 20);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '18px monospace';
        ctx.fillText('Press ENTER to Traverse Next Zone', WIDTH/2, HEIGHT/2 + 30);
        return;
      }

      if (engine.state === 'WORLD_COMPLETED') {
        ctx.fillStyle = '#09090B';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#F59E0B';
        ctx.font = 'bold 36px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`ZONE ${engine.world} FULLY PURIFIED!`, WIDTH/2, HEIGHT/2 - 20);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '18px monospace';
        ctx.fillText('Press ENTER to Travel to Next Zone', WIDTH/2, HEIGHT/2 + 30);
        return;
      }

      if (engine.state === 'PAUSED') {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.7)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 36px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ZONE TRAVERSAL PAUSED', WIDTH/2, HEIGHT/2);
        return;
      }

      // 1. Draw Parallax Background
      renderer.drawParallaxBackground(engine);

      // 2. Draw Sky/Underwater Decorations
      renderer.drawDecorations(engine);

      // 3. Draw Tiles, Platforms, and Goals
      renderer.drawTiles(engine);

      // 4. Draw Enemies & Items
      renderer.drawEntities(engine);

      // 5. Draw Hero Character
      renderer.drawPlayer(engine);

      // 6. Draw Particles & FX
      renderer.drawParticles(engine);

      // 7. Draw HUD Overlay
      renderer.drawHUD(engine);
    };

    const loop = (time: number) => {
      const dt = time - lastTime;
      lastTime = time;
      
      engine.update(dt);
      
      if (engine.state !== gameState) {
        setGameState(engine.state);
      }
      
      render();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      cancelAnimationFrame(rafId);
    };
  }, [gameState]);

  const togglePause = () => {
    if (engineRef.current.state === 'PLAYING') {
      engineRef.current.state = 'PAUSED';
      setGameState('PAUSED');
    } else if (engineRef.current.state === 'PAUSED') {
      engineRef.current.state = 'PLAYING';
      setGameState('PLAYING');
    }
  };

  return (
    <div className="bg-black fixed inset-0 w-full h-[100dvh] flex flex-col justify-center items-center text-zinc-100 font-sans select-none overflow-hidden touch-none">
        <div className="relative w-full h-full flex-grow overflow-hidden bg-black">
            <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="block w-full h-full object-cover" style={{imageRendering: 'pixelated'}} />
            
            {gameState === 'MENU' && !showTutorial && (
              <div className="absolute inset-0 flex flex-col justify-center items-center bg-zinc-950/80 z-20 p-4 backdrop-blur-sm">
                <div className="text-center mb-12 pointer-events-none">
                  <h1 className="text-5xl md:text-6xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-300 to-rose-400 uppercase drop-shadow-[0_0_15px_rgba(192,132,252,0.8)]">
                    BRUJITA AETHERIA
                  </h1>
                  <p className="text-xs md:text-sm tracking-[0.4em] text-fuchsia-300 font-mono mt-2 drop-shadow-[0_0_5px_rgba(232,121,249,0.8)]">
                    EL VIAJE MÁGICO
                  </p>
                </div>
                <div className="flex flex-col items-center gap-6 mt-8">
                  <button 
                    onClick={() => {
                       engineRef.current.audio.init();
                       engineRef.current.audio.playStart();
                       setShowTutorial(true);
                    }} 
                    className="px-8 md:px-12 py-3 md:py-4 bg-purple-900/60 text-fuchsia-300 font-serif font-bold text-xl md:text-2xl uppercase tracking-widest rounded-full border-2 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.4)] hover:bg-purple-800/80 hover:text-white hover:border-fuchsia-400 hover:shadow-[0_0_50px_rgba(232,121,249,0.6)] active:scale-95 transition-all outline-none cursor-pointer"
                  >
                    Comenzar Aventura
                  </button>
                </div>
              </div>
            )}

            {showTutorial && (
              <div className="absolute inset-0 flex flex-col justify-center items-center bg-zinc-950/90 z-30 p-4 backdrop-blur-md">
                <div className="bg-zinc-900/80 border-2 border-purple-500/50 rounded-2xl p-6 md:p-10 max-w-lg w-full shadow-[0_0_50px_rgba(168,85,247,0.3)]">
                  <h2 className="text-3xl font-bold text-fuchsia-400 mb-6 text-center uppercase tracking-wider">Mecánicas de Vuelo</h2>
                  <ul className="space-y-4 text-zinc-300 font-mono text-sm md:text-base mb-8">
                    <li className="flex items-center gap-3">
                      <span className="bg-purple-900/50 px-3 py-1 rounded border border-purple-500/30 text-fuchsia-300 font-bold">← →</span> 
                      <span>Mover la escoba izquierda/derecha</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="bg-purple-900/50 px-3 py-1 rounded border border-purple-500/30 text-fuchsia-300 font-bold">↑</span> 
                      <span>Volar o Saltar</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="bg-purple-900/50 px-3 py-1 rounded border border-purple-500/30 text-fuchsia-300 font-bold">ESPACIO</span> 
                      <span>Lanzar estrellas mágicas</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="bg-purple-900/50 px-3 py-1 rounded border border-purple-500/30 text-fuchsia-300 font-bold">SHIFT</span> 
                      <span>Turbo (Consumo de magia)</span>
                    </li>
                  </ul>
                  <div className="flex justify-center">
                    <button 
                      onClick={() => {
                        setShowTutorial(false);
                        engineRef.current.audio.init();
                        engineRef.current.audio.playStart();
                        engineRef.current.startGame();
                        setGameState('PLAYING');
                      }}
                      className="w-full py-4 bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-bold text-xl uppercase tracking-widest rounded-xl shadow-[0_0_20px_rgba(232,121,249,0.5)] active:scale-95 transition-all outline-none"
                    >
                      ¡A Volar!
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Virtual Gamepad for Mobile/Touch Devices */}
            {gameState === 'PLAYING' && (
              <div className="absolute inset-x-0 bottom-0 h-40 z-40 flex justify-between px-4 pb-6 pointer-events-none md:hidden">
                {/* Left Side: D-PAD */}
                <div className="flex items-end gap-2 pointer-events-auto opacity-60">
                  <button 
                    onPointerDown={(e) => { e.preventDefault(); handleTouchStart('ArrowLeft'); }}
                    onPointerUp={(e) => { e.preventDefault(); handleTouchEnd('ArrowLeft'); }}
                    onPointerLeave={(e) => { e.preventDefault(); handleTouchEnd('ArrowLeft'); }}
                    className="w-16 h-16 bg-zinc-800/80 rounded-full border border-zinc-600 flex items-center justify-center text-3xl active:bg-purple-600/80 transition-colors"
                  >
                    ◀
                  </button>
                  <button 
                    onPointerDown={(e) => { e.preventDefault(); handleTouchStart('ArrowRight'); }}
                    onPointerUp={(e) => { e.preventDefault(); handleTouchEnd('ArrowRight'); }}
                    onPointerLeave={(e) => { e.preventDefault(); handleTouchEnd('ArrowRight'); }}
                    className="w-16 h-16 bg-zinc-800/80 rounded-full border border-zinc-600 flex items-center justify-center text-3xl active:bg-purple-600/80 transition-colors"
                  >
                    ▶
                  </button>
                </div>
                {/* Right Side: Action Buttons */}
                <div className="flex items-end gap-4 pointer-events-auto opacity-60">
                  <button 
                    onPointerDown={(e) => { e.preventDefault(); handleTouchStart('ShiftLeft'); }}
                    onPointerUp={(e) => { e.preventDefault(); handleTouchEnd('ShiftLeft'); }}
                    onPointerLeave={(e) => { e.preventDefault(); handleTouchEnd('ShiftLeft'); }}
                    className="w-14 h-14 bg-blue-800/80 rounded-full border border-blue-600 flex items-center justify-center text-sm font-bold active:bg-blue-600/80 transition-colors mb-2"
                  >
                    DASH
                  </button>
                  <button 
                    onPointerDown={(e) => { e.preventDefault(); handleTouchStart('Space'); }}
                    onPointerUp={(e) => { e.preventDefault(); handleTouchEnd('Space'); }}
                    onPointerLeave={(e) => { e.preventDefault(); handleTouchEnd('Space'); }}
                    className="w-16 h-16 bg-fuchsia-800/80 rounded-full border border-fuchsia-600 flex items-center justify-center text-3xl active:bg-fuchsia-600/80 transition-colors"
                  >
                    ✨
                  </button>
                  <button 
                    onPointerDown={(e) => { e.preventDefault(); handleTouchStart('ArrowUp'); }}
                    onPointerUp={(e) => { e.preventDefault(); handleTouchEnd('ArrowUp'); }}
                    onPointerLeave={(e) => { e.preventDefault(); handleTouchEnd('ArrowUp'); }}
                    className="w-20 h-20 bg-purple-800/80 rounded-full border border-purple-600 flex items-center justify-center text-4xl active:bg-purple-600/80 transition-colors"
                  >
                    ▲
                  </button>
                </div>
              </div>
            )}
        </div>
    </div>
  );
}

