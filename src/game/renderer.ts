import { TileType } from './types';
import { GameEngine } from './engine';
import { WIDTH, HEIGHT, TILE_SIZE } from './constants';
import { NarrativeRenderer } from './narrative/rendererOverlay';

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private narrativeRenderer = new NarrativeRenderer();

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  public drawParallaxBackground(engine: GameEngine) {
    if (!engine || !engine.levelData) return;
    const ctx = this.ctx;
    const width = engine.viewportWidth || WIDTH;
    const cx = engine.cameraX;
    const time = performance.now() / 1000;
    const biome = engine.getCurrentBiome();
    if (!biome) return;
    const isUnderwater = biome.isUnderwater;
    const isNight = engine.levelData.isNight;
    const isOutdoors = biome.isOutdoors;

    ctx.save();

    if (isUnderwater) {
      const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      grad.addColorStop(0, '#0284C7');
      grad.addColorStop(0.5, '#0369A1');
      grad.addColorStop(1, '#082F49');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, HEIGHT);

      ctx.fillStyle = 'rgba(224, 242, 254, 0.08)';
      for (let i = 0; i < 7; i++) {
        const offset = (i * 120 - cx * 0.1) % (width + 200) - 100;
        const wave = Math.sin(time * 1.5 + i) * 20;
        ctx.beginPath();
        ctx.moveTo(offset + wave, 0);
        ctx.lineTo(offset + 60 + wave, 0);
        ctx.lineTo(offset + 120 + wave, HEIGHT);
        ctx.lineTo(offset + 40 + wave, HEIGHT);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#065F46';
      for (let k = 0; k < 15; k++) {
        const kx = (k * 90 - cx * 0.2) % (width + 100) - 50;
        ctx.beginPath();
        ctx.moveTo(kx, HEIGHT);
        for (let y = HEIGHT; y > HEIGHT - 180; y -= 20) {
          const kwave = Math.sin(time * 2 + k + y * 0.05) * 12;
          ctx.lineTo(kx + kwave, y);
        }
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#047857';
        ctx.stroke();
      }

    } else if (isNight) {
      const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      grad.addColorStop(0, '#020617');
      grad.addColorStop(0.6, '#0F172A');
      grad.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, HEIGHT);

      ctx.save();
      const moonX = (width * 0.85 - cx * 0.05) % (width + 200);
      const moonY = 80;
      ctx.fillStyle = '#FDE047';
      ctx.shadowColor = '#FDE047';
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(moonX + 12, moonY - 6, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(0, HEIGHT);
      for (let x = 0; x <= width; x += 40) {
        const worldX = x + cx * 0.15;
        const my = HEIGHT - 80 - Math.abs(Math.sin(worldX * 0.005) * 120 + Math.cos(worldX * 0.01) * 60);
        ctx.lineTo(x, my);
      }
      ctx.lineTo(width, HEIGHT);
      ctx.closePath();
      ctx.fill();

    } else if (isOutdoors) {
      const biome = engine.getCurrentBiome() || engine.levelData.biomes[0];
      const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      grad.addColorStop(0, biome.colors.bg);
      grad.addColorStop(1, '#000000');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, HEIGHT);

      ctx.save();
      const sunX = Math.min(width - 150, 650) - (cx * 0.05) % (width + 200);
      ctx.fillStyle = biome.colors.question;
      ctx.shadowColor = biome.colors.question;
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(sunX, 100, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = biome.colors.mountain || '#166534';
      ctx.beginPath();
      ctx.moveTo(0, HEIGHT);
      for (let x = 0; x <= width; x += 30) {
        const worldX = x + cx * 0.2;
        const my = HEIGHT - 100 - (Math.sin(worldX * 0.008) * 90 + Math.sin(worldX * 0.02) * 30);
        ctx.lineTo(x, my);
      }
      ctx.lineTo(width, HEIGHT);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = biome.colors.ground;
      ctx.beginPath();
      ctx.moveTo(0, HEIGHT);
      for (let x = 0; x <= width; x += 20) {
        const worldX = x + cx * 0.4;
        const my = HEIGHT - 40 - (Math.sin(worldX * 0.015) * 40 + Math.sin(worldX * 0.03) * 20);
        ctx.lineTo(x, my);
      }
      ctx.lineTo(width, HEIGHT);
      ctx.closePath();
      ctx.fill();

    } else {
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, width, HEIGHT);

      ctx.fillStyle = '#18181B';
      for (let p = 0; p < Math.ceil(width / 140) + 2; p++) {
        const px = (p * 140 - cx * 0.3) % (width + 100) - 40;
        ctx.fillRect(px, 0, 45, HEIGHT);
      }
    }

    ctx.restore();
    this.narrativeRenderer.drawSkyAnomalies(this.ctx, engine);
  }

  public drawDecorations(engine: GameEngine) {
    if (!engine || !engine.levelData) return;
    const ctx = this.ctx;
    const width = engine.viewportWidth || WIDTH;
    const cx = engine.cameraX;
    const time = performance.now() / 1000;

    if (!engine.levelData.decorations) return;

    ctx.save();
    for (const dec of engine.levelData.decorations) {
      if (dec.type === 'tree') {
        const px = dec.x - (cx * 0.5);
        if (px + dec.w < -50 || px > width + 50) continue;
        
        ctx.fillStyle = '#09090B';
        ctx.beginPath();
        ctx.moveTo(px + dec.w/2 - 10, dec.y);
        ctx.quadraticCurveTo(px + dec.w/2 - 20, dec.y - dec.h/2, px + dec.w/2 - 5, dec.y - dec.h);
        ctx.lineTo(px + dec.w/2 + 5, dec.y - dec.h);
        ctx.quadraticCurveTo(px + dec.w/2 + 10, dec.y - dec.h/2, px + dec.w/2 + 15, dec.y);
        ctx.fill();

        const sway = Math.sin(time * 2 + dec.x) * 8;
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.arc(px + dec.w/2 + sway, dec.y - dec.h + 20, dec.w * 0.6, 0, Math.PI*2);
        ctx.arc(px + dec.w/2 - dec.w*0.4 + sway*0.8, dec.y - dec.h + 40, dec.w * 0.4, 0, Math.PI*2);
        ctx.arc(px + dec.w/2 + dec.w*0.4 + sway*1.2, dec.y - dec.h + 40, dec.w * 0.4, 0, Math.PI*2);
        ctx.fill();

        ctx.fillStyle = '#4C1D95';
        ctx.shadowColor = '#8B5CF6';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px + dec.w/2 - 10, dec.y - dec.h + 20, 4, 0, Math.PI*2);
        ctx.arc(px + dec.w/2 + 20, dec.y - dec.h + 40, 3, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (dec.type === 'floating_crystal') {
        const px = dec.x - (cx * 0.3);
        if (px + dec.w < -50 || px > width + 50) continue;
        const floatY = Math.sin(time + dec.x) * 10;
        
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.moveTo(px, dec.y + floatY);
        ctx.lineTo(px + dec.w/2, dec.y + dec.h/2 + floatY);
        ctx.lineTo(px + dec.w, dec.y + floatY);
        ctx.lineTo(px + dec.w/2, dec.y - dec.h/2 + floatY);
        ctx.fill();
        
        ctx.fillStyle = '#0F0F13';
        ctx.beginPath();
        ctx.moveTo(px + dec.w/2, dec.y - dec.h/2 + floatY);
        ctx.lineTo(px + dec.w/2, dec.y + dec.h/2 + floatY);
        ctx.lineTo(px + dec.w, dec.y + floatY);
        ctx.fill();

      } else if (dec.type === 'ruins') {
        const px = dec.x - (cx * 0.4); 
        if (px + dec.w < -50 || px > width + 50) continue;
        
        ctx.fillStyle = '#27272A';
        ctx.fillRect(px, dec.y - dec.h * 0.4, dec.w * 0.3, dec.h * 0.4);
        ctx.fillRect(px + dec.w * 0.6, dec.y - dec.h * 0.6, dec.w * 0.4, dec.h * 0.6);
        ctx.fillRect(px + dec.w * 0.2, dec.y - dec.h * 0.1, dec.w * 0.5, dec.h * 0.1);
        ctx.fillStyle = '#3F3F46';
        ctx.fillRect(px, dec.y - dec.h * 0.4, 5, dec.h * 0.4);
        ctx.fillRect(px + dec.w * 0.6, dec.y - dec.h * 0.6, 5, dec.h * 0.6);

      } else if (dec.type === 'obelisk') {
        const px = dec.x - (cx * 0.35); 
        if (px + dec.w < -50 || px > width + 50) continue;
        
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.moveTo(px + dec.w/2, dec.y - dec.h);
        ctx.lineTo(px + dec.w, dec.y);
        ctx.lineTo(px, dec.y);
        ctx.fill();
        
        ctx.fillStyle = '#2DD4BF';
        ctx.shadowColor = '#2DD4BF';
        ctx.shadowBlur = 10;
        ctx.fillRect(px + dec.w/2 - 2, dec.y - dec.h * 0.6, 4, dec.h * 0.2);
        ctx.beginPath(); ctx.arc(px + dec.w/2, dec.y - dec.h * 0.8, 3, 0, Math.PI*2); ctx.fill();
        ctx.shadowBlur = 0;

      } else if (dec.type === 'statue') {
        const px = dec.x - (cx * 0.45); 
        if (px + dec.w < -50 || px > width + 50) continue;
        
        ctx.fillStyle = '#3F3F46';
        ctx.beginPath();
        ctx.arc(px + dec.w/2, dec.y - dec.w/2, dec.w/2, Math.PI, 0);
        ctx.lineTo(px + dec.w, dec.y);
        ctx.lineTo(px, dec.y);
        ctx.fill();
        
        ctx.fillStyle = '#F43F5E';
        ctx.shadowColor = '#F43F5E';
        ctx.shadowBlur = 15;
        ctx.beginPath(); ctx.arc(px + dec.w/3, dec.y - dec.w/2, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + dec.w*2/3, dec.y - dec.w/2, 4, 0, Math.PI*2); ctx.fill();
        ctx.shadowBlur = 0;

      } else if (dec.type === 'giant_crystal') {
        const px = dec.x - (cx * 0.25); 
        if (px + dec.w < -50 || px > width + 50) continue;
        
        ctx.fillStyle = 'rgba(192, 132, 252, 0.4)';
        ctx.beginPath();
        ctx.moveTo(px + dec.w/2, dec.y - dec.h);
        ctx.lineTo(px + dec.w, dec.y);
        ctx.lineTo(px, dec.y);
        ctx.fill();

        ctx.fillStyle = 'rgba(232, 121, 249, 0.6)';
        ctx.beginPath();
        ctx.moveTo(px + dec.w/2, dec.y - dec.h);
        ctx.lineTo(px + dec.w/2 + dec.w/4, dec.y);
        ctx.lineTo(px + dec.w/2 - dec.w/4, dec.y);
        ctx.fill();

      } else if (dec.type === 'mountain') {
        const px = dec.x - (cx * 0.1); 
        if (px + dec.w < -50 || px > width + 50) continue;
        
        const decBiome = engine.getBiomeAt(dec.x);
        ctx.fillStyle = decBiome?.colors.mountain || '#047857';
        ctx.beginPath();
        ctx.moveTo(px, dec.y + dec.h);
        ctx.lineTo(px + dec.w/2, dec.y);
        ctx.lineTo(px + dec.w, dec.y + dec.h);
        ctx.fill();

      } else if (dec.type === 'moon') {
        const px = dec.x - (cx * 0.05); 
        ctx.fillStyle = '#FEF08A';
        ctx.shadowColor = '#FEF08A';
        ctx.shadowBlur = 50;
        ctx.beginPath();
        ctx.arc(px + dec.w/2, dec.y + dec.h/2, dec.w/2, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (dec.type === 'leaf') {
        const px = dec.x - (cx * 0.7);
        const wrappedX = ((px % width) + width) % width; 
        const floatY = (dec.y + (time * 50) + (dec.timerOffset || 0) * 10) % HEIGHT;
        const floatX = Math.cos(time * 2 + (dec.timerOffset || 0)) * 20;
        
        ctx.fillStyle = dec.color || '#A3E635';
        ctx.beginPath();
        ctx.ellipse(wrappedX + floatX, floatY, dec.w, dec.w/2, Math.sin(time*3 + dec.x), 0, Math.PI*2);
        ctx.fill();

      } else if (dec.type === 'firefly') {
        const px = dec.x - (cx * 0.8);
        const wrappedX = ((px % width) + width) % width; 
        
        const floatY = Math.sin(time * 2 + (dec.timerOffset || 0)) * 20;
        const floatX = Math.cos(time * 1.5 + (dec.timerOffset || 0)) * 10;
        
        const alpha = 0.2 + 0.8 * Math.abs(Math.sin(time * 3 + (dec.timerOffset || 0)));
        ctx.fillStyle = dec.color || '#FFF';
        ctx.shadowColor = dec.color || '#FFF';
        ctx.shadowBlur = 10;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        if (dec.nType === 1) {
           ctx.fillRect(wrappedX + floatX, dec.y + floatY, dec.w, dec.w);
        } else {
           ctx.arc(wrappedX + floatX, dec.y + floatY, dec.w, 0, Math.PI*2);
           ctx.fill();
        }
        ctx.globalAlpha = 1.0;
        ctx.shadowBlur = 0;
      }
    }
    ctx.restore();
  }

  public drawTiles(engine: GameEngine) {
    if (!engine || !engine.levelData) return;
    const ctx = this.ctx;
    const width = engine.viewportWidth || WIDTH;
    const cx = engine.cameraX;
    const time = performance.now() / 1000;

    const startX = Math.max(0, Math.floor(cx / TILE_SIZE));
    const endX = Math.min(engine.levelData.tiles[0].length, Math.ceil((cx + width) / TILE_SIZE));

    ctx.save();

    for (let y = 0; y < engine.levelData.tiles.length; y++) {
      for (let x = startX; x < endX; x++) {
        const t = engine.levelData.tiles[y][x];
        if (t === TileType.EMPTY) continue;

        const tilePx = x * TILE_SIZE;
        const biome = engine.getBiomeAt(tilePx) || engine.levelData.biomes[0];

        const drawX = x * TILE_SIZE - cx;
        const drawY = y * TILE_SIZE;

        if (t === TileType.CALDERO_HORIZ_TL || t === TileType.CALDERO_VERT_TL) {
          this.drawRiftGate(drawX, drawY, t === TileType.CALDERO_VERT_TL, time);
          continue;
        }
        if (t === TileType.CALDERO_HORIZ_TR || t === TileType.CALDERO_HORIZ_BL || t === TileType.CALDERO_HORIZ_BR || 
            t === TileType.CALDERO_VERT_TR || t === TileType.CALDERO_VERT_BL || t === TileType.CALDERO_VERT_BR) {
          continue;
        }

        if (t === TileType.FLAGPOLE) {
          if (y === 3) {
            this.drawAstralPortalMeta(drawX, drawY, time);
          }
          continue;
        }
        if (t === TileType.CASTLE) {
          ctx.fillStyle = '#1E1B4B';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#6366F1';
          ctx.strokeRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          continue;
        }

        if (t === TileType.GROUND) {
          const isTopEmpty = y === 0 || engine.levelData.tiles[y - 1][x] === TileType.EMPTY;
          const cxTile = drawX + TILE_SIZE / 2;
          const cyTile = drawY + TILE_SIZE / 2;
          const radius = TILE_SIZE * 0.75;

          const r1 = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          const blobOffset = r1 * 3;

          ctx.fillStyle = biome.colors.brick || '#0F0F13';
          ctx.beginPath();
          ctx.arc(cxTile, cyTile + blobOffset, radius, 0, Math.PI * 2);
          ctx.fill();

          if (isTopEmpty) {
            ctx.fillStyle = biome.colors.pipe;
            ctx.beginPath();
            ctx.arc(cxTile, cyTile - 2 + blobOffset, radius * 0.9, Math.PI, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = biome.colors.ground; 
            ctx.beginPath();
            ctx.arc(cxTile, cyTile - 4 + blobOffset, radius * 0.85, Math.PI, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#2DD4BF';
            for (let i = 0; i < 3; i++) {
                const gx = drawX + (TILE_SIZE/4) * (i+1) + r1 * 2;
                const gy = drawY - 2 + blobOffset;
                const sway = Math.sin(time * 4 + gx) * 3;
                ctx.beginPath();
                ctx.moveTo(gx - 2, gy + 4);
                ctx.lineTo(gx + sway, gy - 2 - r1 * 4);
                ctx.lineTo(gx + 2, gy + 4);
                ctx.fill();
            }
          }
        } else if (t === TileType.BRICK) {
          const r = (Math.sin(x * 11 + y * 7) * 43758) % 1;
          ctx.fillStyle = '#27272A';
          ctx.beginPath();
          ctx.moveTo(drawX + 2, drawY + TILE_SIZE - 2);
          ctx.lineTo(drawX + 6, drawY + 4 + r * 4);
          ctx.lineTo(drawX + 12, drawY + 2);
          ctx.lineTo(drawX + TILE_SIZE - 2, drawY + TILE_SIZE - 2);
          ctx.fill();
          
          ctx.fillStyle = '#4C1D95';
          ctx.beginPath();
          ctx.moveTo(drawX + 6, drawY + TILE_SIZE - 2);
          ctx.lineTo(drawX + 6, drawY + 4 + r * 4);
          ctx.lineTo(drawX + 10, drawY + TILE_SIZE - 2);
          ctx.fill();
        } else if (t === TileType.QUESTION_COIN || t === TileType.QUESTION_POWERUP) {
          const pulse = Math.sin(time * 6 + x) * 2;
          
          ctx.fillStyle = '#18181B';
          ctx.beginPath();
          ctx.arc(drawX + TILE_SIZE/2, drawY + TILE_SIZE/2 + 4, 6, 0, Math.PI*2);
          ctx.fill();

          ctx.fillStyle = t === TileType.QUESTION_COIN ? '#FDE047' : '#2DD4BF';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 10 + pulse;
          
          ctx.beginPath();
          ctx.moveTo(drawX + TILE_SIZE/2, drawY + 4 - pulse);
          ctx.lineTo(drawX + TILE_SIZE/2 - 4, drawY + TILE_SIZE/2);
          ctx.lineTo(drawX + TILE_SIZE/2 + 4, drawY + TILE_SIZE/2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (t === TileType.USED_BLOCK) {
          ctx.fillStyle = '#18181B';
          ctx.beginPath();
          ctx.arc(drawX + TILE_SIZE/2, drawY + TILE_SIZE/2 + 4, 6, 0, Math.PI*2);
          ctx.fill();
          
          ctx.strokeStyle = '#3F3F46';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(drawX + TILE_SIZE/2 - 4, drawY + TILE_SIZE/2);
          ctx.lineTo(drawX + TILE_SIZE/2 - 2, drawY + TILE_SIZE/2 - 4);
          ctx.moveTo(drawX + TILE_SIZE/2 + 4, drawY + TILE_SIZE/2);
          ctx.lineTo(drawX + TILE_SIZE/2 + 2, drawY + TILE_SIZE/2 - 2);
          ctx.stroke();
          ctx.fillRect(drawX + TILE_SIZE - 2, drawY, 2, TILE_SIZE);
        }
      }
    }

    ctx.restore();
  }

  private drawAstralPortalMeta(x: number, y: number, time: number) {
    const ctx = this.ctx;
    ctx.save();

    const portalHeight = 12 * TILE_SIZE;
    const portalWidth = 64;

    const beamGrad = ctx.createLinearGradient(x, y, x + portalWidth, y);
    beamGrad.addColorStop(0, 'rgba(168, 85, 247, 0.1)');
    beamGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.4)');
    beamGrad.addColorStop(1, 'rgba(168, 85, 247, 0.1)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(x - 16, y, portalWidth + 32, portalHeight);

    ctx.fillStyle = '#312E81';
    ctx.fillRect(x, y, 16, portalHeight);
    ctx.fillStyle = '#818CF8';
    ctx.fillRect(x + 4, y, 4, portalHeight);

    ctx.fillStyle = '#312E81';
    ctx.fillRect(x + portalWidth - 16, y, 16, portalHeight);
    ctx.fillStyle = '#818CF8';
    ctx.fillRect(x + portalWidth - 12, y, 4, portalHeight);

    const centerY = y + portalHeight / 2;
    const centerX = x + portalWidth / 2;

    ctx.shadowColor = '#38BDF8';
    ctx.shadowBlur = 20;

    for (let ring = 0; ring < 3; ring++) {
      const radius = 24 + ring * 14;
      const angle = time * (ring % 2 === 0 ? 2 : -2) + ring;
      const rx = centerX + Math.cos(angle) * radius * 0.4;
      const ry = centerY + Math.sin(angle) * radius;

      ctx.fillStyle = ring === 0 ? '#38BDF8' : ring === 1 ? '#A855F7' : '#F43F5E';
      ctx.beginPath();
      ctx.arc(rx, ry, 6 - ring, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#C084FC';
    ctx.beginPath();
    ctx.moveTo(centerX, y - 24);
    ctx.lineTo(centerX + 16, y);
    ctx.lineTo(centerX, y + 24);
    ctx.lineTo(centerX - 16, y);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private drawRiftGate(x: number, y: number, isVertical: boolean, time: number) {
    const ctx = this.ctx;
    ctx.save();

    const w = TILE_SIZE * 2;
    const h = TILE_SIZE * 2;
    const cx = x + w / 2;
    const cy = y + h / 2;

    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h);
    ctx.lineTo(x + 10, y + 4);
    ctx.lineTo(x + w - 10, y - 6);
    ctx.lineTo(x + w - 4, y + h);
    ctx.fill();

    const portalPulse = Math.sin(time * 5) * 4;
    ctx.shadowColor = '#4C1D95';
    ctx.shadowBlur = 20;
    
    ctx.fillStyle = '#581C87';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10 + portalPulse, 18, Math.sin(time)*0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 3, 10 + portalPulse/2, Math.sin(time)*0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  public drawPlayer(engine: GameEngine) {
    const p = engine.player;
    if (p.isDead) {
      this.drawDeadPlayer(p.x - engine.cameraX, p.y);
      return;
    }

    if (p.invulnerableTimer > 0 && Math.floor(performance.now() / 80) % 2 === 0) {
      return;
    }

    const ctx = this.ctx;
    const time = performance.now() / 1000;

    ctx.save();
    const drawX = p.x - engine.cameraX;
    ctx.translate(drawX + p.w / 2, p.y + p.h / 2);
    
    if (!p.facingRight) ctx.scale(-1, 1);

    const isUnderwaterLevel = engine.getCurrentBiome()?.isUnderwater || false;
    if (isUnderwaterLevel && Math.abs(p.vx) > 0.5) {
        ctx.rotate(0.3);
    }

    if (p.isFlying) {
       ctx.save();
       ctx.translate(0, 10);
       ctx.fillStyle = '#78350F';
       ctx.fillRect(-20, -2, 40, 4);
       ctx.fillStyle = '#D97706';
       ctx.beginPath();
       ctx.moveTo(-20, -4);
       ctx.lineTo(-30, -8);
       ctx.lineTo(-30, 8);
       ctx.lineTo(-20, 4);
       ctx.fill();
       ctx.restore();
    }

    const themes = [
      { dress: '#5B21B6', dressShadow: '#3B0764', hat: '#4C1D95', hair: '#27272A', hairShadow: '#09090B', accent: '#C084FC', wand: '#A855F7', skin: '#9c5d3b', skinShadow: '#6b3a20', outline: '#0F0F0F' }, 
      { dress: '#92400E', dressShadow: '#78350F', hat: '#713F12', hair: '#27272A', hairShadow: '#09090B', accent: '#FDE047', wand: '#F59E0B', skin: '#9c5d3b', skinShadow: '#6b3a20', outline: '#0F0F0F' }, 
      { dress: '#BE123C', dressShadow: '#881337', hat: '#9F1239', hair: '#27272A', hairShadow: '#09090B', accent: '#FEF08A', wand: '#F43F5E', skin: '#9c5d3b', skinShadow: '#6b3a20', outline: '#0F0F0F' }  
    ];
    const theme = themes[p.state] || themes[0];

    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = theme.outline;

    const headY = -p.h / 2 + (p.crouching ? 8 : 2);

    const localVx = p.facingRight ? p.vx : -p.vx; 
    const speed = Math.abs(localVx);
    const isMoving = speed > 0.05 || Math.abs(p.vy) > 0.05;
    
    let targetTipXInertia = -localVx * 10; 
    let targetTipYInertia = 0;

    const isUnderwater = engine.getCurrentBiome()?.isUnderwater || false;

    if (isUnderwater) {
        targetTipYInertia -= 15; 
        if (p.vy > 1.5) targetTipYInertia -= p.vy * 4; 
        else if (p.vy < 0) targetTipYInertia -= p.vy * 2;
    } else {
        if (p.vy > 1.5) {
            targetTipYInertia = -p.vy * 10;
        } else if (p.vy < 0) {
            targetTipYInertia = -p.vy * 2;
        } else if (speed > 0.1) {
            targetTipYInertia = Math.sin(p.walkFrame * Math.PI * 2) * 4; 
        } else {
            targetTipYInertia = Math.sin(time * 2) * 1.5; 
        }
    }

    let wAmp = isUnderwater ? 1.5 + speed * 2 : 0.4 + speed * 1.2;
    let wFreq = isUnderwater ? 1.2 + speed * 1.5 : 1.5 + speed * 3;

    const lerpSpeed = isUnderwater ? 0.015 : 0.05; 
    p.hairInertiaX += (targetTipXInertia - p.hairInertiaX) * lerpSpeed;
    p.hairInertiaY += (targetTipYInertia - p.hairInertiaY) * lerpSpeed;

    const ix = p.hairInertiaX;
    const iy = p.hairInertiaY;

    const hairFloorY = p.h / 2 - 4;

    const drawPendulumHair = (startX: number, startY: number, restLength: number, tipOffsetX: number, tipOffsetY: number, bendX: number, bendY: number, width: number) => {
        let tx = startX + tipOffsetX;
        let ty = startY + restLength + tipOffsetY;
        
        let dx = tx - startX;
        let dy = ty - startY;
        let currentLen = Math.sqrt(dx*dx + dy*dy) || 1;
        
        let constrainedLen = currentLen;
        if (constrainedLen < restLength * 0.9) constrainedLen = restLength * 0.9;
        if (constrainedLen > restLength * 1.2) constrainedLen = restLength * 1.2;
        
        dx = (dx / currentLen) * constrainedLen;
        dy = (dy / currentLen) * constrainedLen;
        
        let finalTipX = startX + dx;
        let finalTipY = startY + dy;

        if (finalTipY > hairFloorY) {
          const ratio = (hairFloorY - startY) / (finalTipY - startY || 1);
          finalTipX = startX + (finalTipX - startX) * ratio;
          finalTipY = hairFloorY;
        }

        const c1x = startX + (finalTipX - startX) * 0.4 + bendX;
        const c1y = startY + (finalTipY - startY) * 0.4 + bendY;
        const c2x = startX + (finalTipX - startX) * 0.7 + bendX * 1.2;
        const c2y = startY + (finalTipY - startY) * 0.7 + bendY * 1.2;

        ctx.beginPath();
        ctx.moveTo(startX - width, startY);
        ctx.bezierCurveTo(c1x - width, c1y, c2x - width*0.6, c2y, finalTipX, finalTipY);
        ctx.bezierCurveTo(c2x + width*0.6, c2y, c1x + width, c1y, startX + width, startY);
        ctx.closePath();
        ctx.fill(); 
        ctx.stroke();
    };

    ctx.save();
    ctx.fillStyle = theme.hairShadow; 
    
    let wave1 = Math.sin(time * wFreq) * wAmp;
    let wave2 = Math.sin(time * wFreq + 1) * wAmp;
    let wave3 = Math.sin(time * wFreq + 0.5) * wAmp * 1.2;

    let disp = isUnderwater ? 8 : 4;

    drawPendulumHair(-5, headY + 5, 35, 
                     -disp + ix + wave1, iy, 
                     -4 + ix*0.2, iy*0.1, 
                     5);
                    
    drawPendulumHair(3, headY + 5, 32, 
                     disp + ix + wave2, iy, 
                     4 + ix*0.2, iy*0.1, 
                     5);

    ctx.fillStyle = theme.hair; 
    drawPendulumHair(-1, headY + 4, 42, 
                     ix + wave3, iy, 
                     ix*0.3, iy*0.2, 
                     7);
    ctx.restore();

    const backArmSwing = Math.sin(p.walkFrame * Math.PI) * 6;
    const backArmX = -p.w / 4 - backArmSwing * 0.5;
    const backArmY = p.crouching ? 8 : (p.vy !== 0 ? 0 : 5 + backArmSwing * 0.3);
    
    ctx.fillStyle = theme.dressShadow;
    ctx.beginPath(); ctx.arc(backArmX, backArmY, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = theme.skinShadow; 
    ctx.beginPath(); ctx.arc(backArmX - 2, backArmY + 2, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const legStride = Math.sin(p.walkFrame * Math.PI) * (isUnderwater ? 3.5 : 5);
    let legLeftX = -p.w / 4, legRightX = 2;
    let legLeftY = p.h / 4, legRightY = p.h / 4;

    if (p.crouching) { legLeftY += 2; legRightY += 2; }
    else if (p.vy < 0) { legLeftY -= 3; legRightY += 2; }
    else if (p.vy > 0) { legLeftX -= 2; legRightX -= 2; legLeftY -= 2; legRightY -= 2; }
    else { legLeftX += legStride; legRightX -= legStride; }

    const drawLeg = (x: number, y: number, isBack: boolean) => {
      ctx.fillStyle = isBack ? '#18181B' : '#27272A';
      ctx.beginPath();
      if (ctx.roundRect) {
          ctx.roundRect(x, y, 5, p.h / 4, 2);
      } else {
          ctx.fillRect(x, y, 5, p.h / 4);
      }
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = isBack ? '#27272A' : '#3F3F46';
      ctx.beginPath();
      if (ctx.roundRect) {
          ctx.roundRect(x - 2, y + p.h / 4 - 4, 9, 6, 2);
      } else {
          ctx.fillRect(x - 2, y + p.h / 4 - 4, 9, 6);
      }
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = theme.accent;
      ctx.fillRect(x + 1, y + p.h / 4 - 3, 3, 2);
    };

    drawLeg(legLeftX, legLeftY, true);
    drawLeg(legRightX, legRightY, false);

    ctx.fillStyle = theme.dress;
    const skirtY = p.crouching ? 2 : -p.h / 6;
    const skirtH = p.crouching ? p.h / 3 : p.h / 2.2;
    
    ctx.beginPath();
    ctx.moveTo(-p.w / 3 - 2, skirtY);
    ctx.lineTo(p.w / 3 + 2, skirtY);
    ctx.quadraticCurveTo(p.w / 3 + 6, skirtY + skirtH / 2, p.w / 3 + 8, skirtY + skirtH);
    ctx.quadraticCurveTo(0, skirtY + skirtH + 3, -p.w / 3 - 8, skirtY + skirtH);
    ctx.quadraticCurveTo(-p.w / 3 - 6, skirtY + skirtH / 2, -p.w / 3 - 2, skirtY);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = theme.dressShadow;
    ctx.beginPath();
    ctx.moveTo(-p.w / 3 - 6, skirtY + skirtH - 4);
    ctx.quadraticCurveTo(0, skirtY + skirtH + 1, p.w / 3 + 6, skirtY + skirtH - 4);
    ctx.lineTo(p.w / 3 + 8, skirtY + skirtH);
    ctx.quadraticCurveTo(0, skirtY + skirtH + 3, -p.w / 3 - 8, skirtY + skirtH);
    ctx.fill();

    ctx.fillStyle = theme.hairShadow;
    let sideWave1 = Math.sin(time*wFreq + 3) * wAmp * 0.8;
    drawPendulumHair(10, headY + 2, 25, 
                     4 + ix*0.4 + sideWave1, iy*0.5, 
                     2 + ix*0.1, iy*0.1, 
                     2.5);

    ctx.fillStyle = theme.skin;
    ctx.beginPath(); ctx.arc(0, headY + 8, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'; 
    ctx.beginPath(); ctx.arc(0, headY + 8, 12, Math.PI, 0); ctx.fill();

    ctx.fillStyle = 'rgba(239, 68, 68, 0.4)'; 
    ctx.beginPath();
    ctx.ellipse(3, headY + 13, 3, 2, 0, 0, Math.PI * 2); 
    ctx.ellipse(11, headY + 12, 1.5, 2, 0, 0, Math.PI * 2); 
    ctx.fill();

    const drawEye = (ex: number, ey: number, isSmall: boolean) => {
      if (p.blinkTimer > 0) {
        ctx.strokeStyle = theme.outline;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); 
        ctx.moveTo(ex - 3, ey + 2); 
        ctx.quadraticCurveTo(ex + 1, ey + 4, ex + 4, ey + 2); 
        ctx.stroke();
        
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ex - 2, ey + 3); ctx.lineTo(ex - 3, ey + 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex + 1, ey + 3); ctx.lineTo(ex + 1, ey + 6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex + 4, ey + 2); ctx.lineTo(ex + 5, ey + 5); ctx.stroke();
        return;
      }

      const sX = isSmall ? 0.7 : 1;
      const sY = isSmall ? 0.8 : 1;

      ctx.lineWidth = 2 * sY;
      ctx.beginPath(); ctx.moveTo(ex - 4*sX, ey - 4*sY); ctx.quadraticCurveTo(ex + 2*sX, ey - 8*sY, ex + 6*sX, ey - 3*sY); ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(ex, ey, 4.5*sX, 6*sY, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      
      const irisGrad = ctx.createLinearGradient(ex, ey - 4*sY, ex, ey + 4*sY);
      irisGrad.addColorStop(0, '#581C87');
      irisGrad.addColorStop(1, '#C084FC');
      ctx.fillStyle = irisGrad;
      ctx.beginPath(); ctx.ellipse(ex + 0.5*sX, ey + 0.5*sY, 3.5*sX, 4.8*sY, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = theme.outline;
      ctx.beginPath(); ctx.ellipse(ex + 0.5*sX, ey + 1*sY, 2*sX, 3*sY, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 1.5*sX, ey - 2.5*sY, 1.8*sX, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ex + 2*sX, ey + 2.5*sY, 1.0*sX, 0, Math.PI * 2); ctx.fill();
    };

    ctx.fillStyle = theme.skinShadow;
    ctx.beginPath(); ctx.arc(10, headY + 11.5, 1, 0, Math.PI * 2); ctx.fill();

    if (p.blinkTimer > 0) {
       ctx.lineWidth = 1.2;
       ctx.beginPath(); ctx.arc(8, headY + 11, 3, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    } else {
       ctx.lineWidth = 1.2;
       ctx.beginPath(); ctx.arc(8, headY + 13, 2.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }

    drawEye(3, headY + 8, false);
    drawEye(10.5, headY + 7.5, true);

    ctx.fillStyle = theme.hair;
    ctx.beginPath();
    ctx.moveTo(-13, headY + 4);
    ctx.quadraticCurveTo(-4, headY + 10, 2, headY + 4);
    ctx.quadraticCurveTo(10, headY + 12, 14, headY + 3);
    ctx.quadraticCurveTo(0, headY - 4, -13, headY + 4);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = theme.hair;
    let sideWave2 = Math.sin(time*wFreq + 2) * wAmp * 0.8;
    drawPendulumHair(-8, headY + 2, 28, 
                     -4 + ix*0.6 + sideWave2, iy*0.6, 
                     -2 + ix*0.2, iy*0.2, 
                     3.5);

    ctx.lineWidth = 1.8;
    ctx.fillStyle = theme.hat;
    ctx.beginPath(); ctx.ellipse(0, headY + 1, 18, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = theme.dressShadow;
    ctx.beginPath(); ctx.ellipse(0, headY + 2, 17, 3, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = theme.accent;
    ctx.beginPath(); ctx.ellipse(0, headY - 1, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const hatBendX = isMoving ? -localVx * 1.5 : 0;
    ctx.fillStyle = theme.hat;
    ctx.beginPath();
    ctx.moveTo(-10, headY - 2);
    ctx.lineTo(10, headY - 2);
    
    const hatTipX = hatBendX + Math.sin(time * (isUnderwater ? 3 : 8)) * (speed + 0.5); 
    ctx.quadraticCurveTo(6 + hatTipX, headY - 16, hatTipX, headY - 28);
    ctx.quadraticCurveTo(-4 + hatTipX, headY - 16, -10, headY - 2);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-2 + hatTipX * 0.5, headY - 15);
    ctx.quadraticCurveTo(2 + hatTipX * 0.5, headY - 13, 6 + hatTipX * 0.3, headY - 14);
    ctx.stroke();

    const starGrad = ctx.createRadialGradient(hatTipX, headY - 28, 0, hatTipX, headY - 28, 6);
    starGrad.addColorStop(0, '#FFFFFF'); starGrad.addColorStop(0.5, '#FDE047'); starGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = starGrad;
    ctx.beginPath(); ctx.arc(hatTipX, headY - 28, 6, 0, Math.PI * 2); ctx.fill();

    if (p.shootingTimer > 0) {
        const handX = 12;
        const handY = p.crouching ? 9 : (p.vy !== 0 ? 3 : 6);

        ctx.fillStyle = theme.dress;
        ctx.beginPath(); ctx.arc(handX - 3, handY, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = theme.skin;
        ctx.beginPath(); ctx.arc(handX, handY, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(handX - 1, handY + 1); ctx.lineTo(handX + 13, handY - 10); ctx.stroke();

        const wandTipX = handX + 14, wandTipY = handY - 11;
        const wandGlow = ctx.createRadialGradient(wandTipX, wandTipY, 0, wandTipX, wandTipY, 12);
        wandGlow.addColorStop(0, '#FFFFFF'); wandGlow.addColorStop(0.3, theme.wand); wandGlow.addColorStop(1, 'rgba(255,255,255,0)');
        
        ctx.fillStyle = wandGlow;
        ctx.beginPath(); ctx.arc(wandTipX, wandTipY, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(wandTipX, wandTipY, 2, 0, Math.PI * 2); ctx.fill();

        const ringAlpha = p.shootingTimer / 15;
        ctx.strokeStyle = `rgba(254, 240, 138, ${ringAlpha})`; 
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(wandTipX, wandTipY, 6 + (15 - p.shootingTimer) * 1.2, (6 + (15 - p.shootingTimer) * 1.2) * 0.8, -Math.PI / 6, 0, Math.PI * 2); ctx.stroke();

    } else {
        const frontArmSwing = Math.sin(p.walkFrame * Math.PI + Math.PI) * 6;
        const handX = 3 + frontArmSwing * 0.5;
        const handY = p.crouching ? 9 : (p.vy !== 0 ? 4 : 8 + frontArmSwing * 0.3);

        ctx.fillStyle = theme.dressShadow;
        ctx.beginPath(); ctx.arc(handX - 2, handY - 3, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = theme.skin;
        ctx.beginPath(); ctx.arc(handX, handY, 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  private drawDeadPlayer(x: number, y: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = '#EF4444';
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(x + 16, y + 16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  public drawEntities(engine: GameEngine) {
    if (!engine || !engine.levelData) return;
    const ctx = this.ctx;
    const width = engine.viewportWidth || WIDTH;
    const cx = engine.cameraX;
    const time = performance.now() / 1000;

    for (const e of engine.entities) {
      const drawX = e.x - cx;
      const drawY = e.y;

      if (drawX + e.w < -50 || drawX > width + 50) continue;

      ctx.save();

      if (e.type === 'FIREBALL' || e.type === 'MAGIC_STAR') {
        const isRed = e.tier === 2;
        const isGold = e.tier === 1;
        
        ctx.shadowColor = isRed ? '#F43F5E' : (isGold ? '#F59E0B' : '#C084FC');
        ctx.shadowBlur = isRed ? 20 : 14;
        ctx.fillStyle = isRed ? '#BE123C' : (isGold ? '#FEF08A' : '#E879F9');
        
        const starCenterX = drawX + e.w / 2;
        const starCenterY = drawY + e.h / 2;
        const spikes = isRed ? 7 : 5;
        const outerRadius = e.w / 2;
        const innerRadius = e.w / 4;
        
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const radius = i % 2 === 0 ? outerRadius : innerRadius;
          const angle = (i * Math.PI) / spikes + time * (isRed ? -10 : 5);
          const x = starCenterX + Math.cos(angle) * radius;
          const y = starCenterY + Math.sin(angle) * radius;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      }

      else if (e.type === 'GOOMBA') {
        const wobble = Math.sin(time * 15) * 2;
        ctx.fillStyle = '#09090B';
        ctx.shadowColor = '#4C1D95';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.moveTo(drawX + 4, drawY + e.h);
        ctx.lineTo(drawX - 2, drawY + e.h / 2 + wobble);
        ctx.lineTo(drawX + e.w / 2, drawY + wobble);
        ctx.lineTo(drawX + e.w + 2, drawY + e.h / 2 - wobble);
        ctx.lineTo(drawX + e.w - 4, drawY + e.h);
        ctx.fill();

        ctx.fillStyle = '#EF4444';
        ctx.shadowColor = '#EF4444';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.ellipse(drawX + 8, drawY + 10 + wobble, 3, 5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(drawX + 18, drawY + 10 + wobble, 3, 5, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      else if (e.type === 'KOOPA') {
        ctx.translate(drawX + e.w / 2, drawY + e.h / 2);
        if (e.vx > 0) ctx.scale(-1, 1);
        
        ctx.fillStyle = '#18181B';
        ctx.shadowColor = '#9D174D';
        ctx.shadowBlur = 20;
        
        ctx.beginPath();
        ctx.moveTo(-14, 12);
        ctx.lineTo(-10, -6);
        ctx.lineTo(0, -14);
        ctx.lineTo(10, -6);
        ctx.lineTo(14, 12);
        ctx.fill();

        ctx.strokeStyle = '#BE123C';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, 12); ctx.lineTo(0, 0); ctx.lineTo(6, 12);
        ctx.stroke();

        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(10, -2, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      else if (e.type === 'GHOST') {
        const hover = Math.sin(time * 5 + e.x) * 6;
        ctx.fillStyle = 'rgba(9, 9, 11, 0.9)';
        ctx.shadowColor = '#7C3AED';
        ctx.shadowBlur = 20;
        
        ctx.beginPath();
        ctx.moveTo(drawX + e.w/2, drawY + 4 + hover);
        ctx.quadraticCurveTo(drawX + e.w + 6, drawY + 12 + hover, drawX + e.w, drawY + e.h + hover);
        ctx.lineTo(drawX + e.w/2 + 4, drawY + e.h - 4 + hover);
        ctx.lineTo(drawX + e.w/2 - 4, drawY + e.h + hover);
        ctx.quadraticCurveTo(drawX - 6, drawY + 12 + hover, drawX + e.w/2, drawY + 4 + hover);
        ctx.fill();

        ctx.fillStyle = '#C084FC';
        ctx.beginPath();
        ctx.arc(drawX + e.w / 2 + (e.vx > 0 ? 3 : -3), drawY + 12 + hover, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      else if (e.type === 'BAT') {
        const wingY = Math.sin(time * 15) * 12;
        ctx.fillStyle = '#09090B';
        ctx.shadowColor = '#BE123C';
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(drawX + e.w/2, drawY + e.h/2, 6, 0, Math.PI*2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(drawX + e.w/2 - 6, drawY + e.h/2);
        ctx.lineTo(drawX - 16, drawY + e.h/2 - 8 + wingY);
        ctx.lineTo(drawX - 8, drawY + e.h/2 + 4 + wingY*0.5);
        ctx.lineTo(drawX + e.w/2 - 4, drawY + e.h/2 + 4);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(drawX + e.w/2 + 6, drawY + e.h/2);
        ctx.lineTo(drawX + e.w + 16, drawY + e.h/2 - 8 + wingY);
        ctx.lineTo(drawX + e.w + 8, drawY + e.h/2 + 4 + wingY*0.5);
        ctx.lineTo(drawX + e.w/2 + 4, drawY + e.h/2 + 4);
        ctx.fill();

        ctx.fillStyle = '#F43F5E';
        ctx.fillRect(drawX + e.w/2 - 4, drawY + e.h/2 - 2, 2, 2);
        ctx.fillRect(drawX + e.w/2 + 2, drawY + e.h/2 - 2, 2, 2);
      }

      else if (e.type === 'SLIME') {
        const stretch = (e.vy !== 0) ? 6 : 0;
        ctx.translate(drawX + e.w / 2, drawY + e.h / 2);
        
        ctx.fillStyle = '#65A30D';
        ctx.shadowColor = '#A3E635';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.ellipse(0, stretch/2, 12 - stretch/2, 12 + stretch, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#D9F99D';
        ctx.beginPath();
        ctx.arc(-4, -4 + stretch/2, 2, 0, Math.PI*2);
        ctx.arc(4, -4 + stretch/2, 2, 0, Math.PI*2);
        ctx.fill();
      }

      else if (e.type === 'SHOOTER') {
        ctx.translate(drawX + e.w / 2, drawY + e.h / 2);
        ctx.fillStyle = '#18181B';
        for(let i=0; i<8; i++) {
            const ang = (i * Math.PI * 2) / 8;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang-0.3)*8, Math.sin(ang-0.3)*8);
            ctx.lineTo(Math.cos(ang)*18, Math.sin(ang)*18);
            ctx.lineTo(Math.cos(ang+0.3)*8, Math.sin(ang+0.3)*8);
            ctx.fill();
        }
      }

      else if (e.type === 'ENEMY_PROJECTILE') {
        ctx.fillStyle = '#F43F5E';
        ctx.shadowColor = '#BE123C';
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.arc(drawX + e.w/2, drawY + e.h/2, e.w/2, 0, Math.PI*2);
        ctx.fill();
      }

      else if (e.type === 'NPC_FAIRY') {
        ctx.fillStyle = '#FEF08A';
        ctx.shadowColor = '#FDE047';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(drawX + e.w/2, drawY + e.h/2, 4, 0, Math.PI*2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(253, 224, 71, 0.5)';
        const flap = Math.sin(time * 20) * 4;
        ctx.beginPath();
        ctx.ellipse(drawX + e.w/2 - 6, drawY + e.h/2 - flap, 4, 2, -0.5, 0, Math.PI*2);
        ctx.ellipse(drawX + e.w/2 + 6, drawY + e.h/2 - flap, 4, 2, 0.5, 0, Math.PI*2);
        ctx.fill();
      }
      else if (e.type === 'NPC_FROG') {
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.ellipse(drawX + e.w/2, drawY + e.h - 6, 8, 6, 0, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#ECFCCB';
        ctx.beginPath();
        ctx.arc(drawX + e.w/2 - 4, drawY + e.h - 10, 3, 0, Math.PI*2);
        ctx.arc(drawX + e.w/2 + 4, drawY + e.h - 10, 3, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = '#064E3B';
        ctx.fillRect(drawX + e.w/2 - 5, drawY + e.h - 10, 2, 2);
        ctx.fillRect(drawX + e.w/2 + 3, drawY + e.h - 10, 2, 2);
      }

      else if (['Piraña', 'Medusa', 'Calamar', 'Tiburón', 'Pulpo'].includes(e.type)) {
         ctx.shadowColor = '#1D4ED8';
         ctx.shadowBlur = 15;
         ctx.fillStyle = '#0F172A';

         if (e.type === 'Medusa') {
            ctx.beginPath();
            ctx.arc(drawX + 16, drawY + 12, 12, Math.PI, 0);
            ctx.fill();
            ctx.strokeStyle = '#3B82F6';
            ctx.lineWidth = 2;
            for (let t = 0; t < 5; t++) {
              const tx = drawX + 4 + t * 6;
              const twave = Math.sin(time * 5 + t) * 5;
              ctx.beginPath();
              ctx.moveTo(tx, drawY + 12);
              ctx.lineTo(tx + twave, drawY + 28);
              ctx.stroke();
            }
         } else {
            ctx.beginPath();
            ctx.moveTo(drawX + 32, drawY + 16);
            ctx.lineTo(drawX, drawY + 8);
            ctx.lineTo(drawX + 8, drawY + 16);
            ctx.lineTo(drawX, drawY + 24);
            ctx.fill();
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(drawX + 22, drawY + 12, 2, 0, Math.PI*2);
            ctx.fill();
         }
      }

      else if (e.type === 'MUSHROOM' || e.type === 'ONEUP' || e.type === 'FLOWER') {
        const isOneup = e.type === 'ONEUP';
        const isFlower = e.type === 'FLOWER';
        ctx.fillStyle = isOneup ? '#22C55E' : (isFlower ? '#F43F5E' : '#C084FC');
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.arc(drawX + e.w/2, drawY + e.h/2, e.w/2, 0, Math.PI*2);
        ctx.fill();
      }

      else if (e.type.startsWith('BOSS')) {
         ctx.fillStyle = '#09090B';
         ctx.shadowColor = '#BE123C';
         ctx.shadowBlur = 30;
         
         ctx.fillRect(drawX, drawY, e.w, e.h);
         ctx.fillStyle = '#EF4444';
         ctx.fillRect(drawX + 10, drawY + 10, 10, 10);
         ctx.fillRect(drawX + e.w - 20, drawY + 10, 10, 10);
      }

      ctx.restore();
    }
  }

  public drawParticles(engine: GameEngine) {
    const ctx = this.ctx;
    const cx = engine.cameraX;

    ctx.save();
    for (const p of engine.particles) {
      if (p.type === 'text') {
        ctx.fillStyle = p.color;
        ctx.font = 'bold 14px monospace';
        ctx.fillText(p.text, p.x - cx, p.y);
      } else if (p.type === 'bubble') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x - cx, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    this.narrativeRenderer.drawNodes(this.ctx, engine);
    this.narrativeRenderer.drawCompanionStar(this.ctx, engine);
    this.narrativeRenderer.drawWhispersAndPrompt(this.ctx, engine);
    this.narrativeRenderer.drawAnalogEffects(this.ctx, engine);
  }

  public drawHUD(engine: GameEngine) {
    const ctx = this.ctx;
    const width = engine.viewportWidth || WIDTH;
    ctx.save();

    ctx.fillStyle = 'rgba(9, 9, 11, 0.7)';
    ctx.fillRect(0, 0, width, 36);

    ctx.fillStyle = '#E4E4E7';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';

    const biome = engine.getCurrentBiome();
    const biomeName = biome ? biome.name : 'Zona Mística';

    ctx.fillText(`MAGIA: ${engine.stats.score}`, 20, 23);
    ctx.fillText(`RITUALES: ${engine.stats.coins}`, 180, 23);
    ctx.fillText(`VIDAS: ${engine.stats.lives}`, 340, 23);
    ctx.fillText(`MUNDO: ${engine.world}`, 480, 23);
    
    ctx.textAlign = 'right';
    ctx.fillStyle = '#C084FC';
    ctx.fillText(biomeName.toUpperCase(), width - 20, 23);

    ctx.restore();
    this.narrativeRenderer.drawHUDNarrativeHint(this.ctx, engine);
  }
}
