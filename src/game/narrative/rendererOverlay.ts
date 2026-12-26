import { GameEngine } from '../engine';
import { HEIGHT, TILE_SIZE, WIDTH } from '../constants';
import { NarrativeNode, SpecialEventType } from './types';

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export class NarrativeRenderer {
  public drawSkyAnomalies(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const n = engine.narrative;
    const width = engine.viewportWidth || WIDTH;
    const cx = engine.cameraX;
    const time = performance.now() / 1000;
    const biome = engine.getCurrentBiome();
    if (!biome) return;

    ctx.save();

    // Disappearing stars in night / dark skies (iconic prologue motif)
    if (engine.levelData.isNight || !biome.isOutdoors) {
      const totalStars = 42;
      const visibleCount = Math.max(0, Math.round(totalStars * n.anomaly.skyStarFactor));
      for (let i = 0; i < visibleCount; i++) {
        const sx = ((hash(i * 3.1) * (width + 200) - cx * 0.04) % (width + 200) + (width + 200)) % (width + 200) - 40;
        const sy = 42 + hash(i * 7.7) * (HEIGHT * 0.42);
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * (1.2 + hash(i) * 2) + i));
        const r = i % 7 === 0 ? 1.8 : 1.1;
        ctx.fillStyle = i % 11 === 0 ? `rgba(253, 224, 71, ${twinkle * 0.9})` : `rgba(248, 250, 252, ${twinkle * 0.75})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle yellow fluorescent ceiling strips in liminal zones (far background only)
    if (n.currentBiomeTheme.hasFluorescentHints && !biome.isUnderwater) {
      const stripSpacing = 220;
      const start = Math.floor((cx * 0.25) / stripSpacing) * stripSpacing - 120;
      for (let x = start; x < cx * 0.25 + width + 240; x += stripSpacing) {
        const drawX = x - cx * 0.25;
        const flick = Math.sin(time * 18 + x * 0.1) > 0.94 ? 0.04 : 0.11;
        const grad = ctx.createLinearGradient(drawX, 54, drawX, 190);
        grad.addColorStop(0, `rgba(254, 240, 138, ${flick * 1.4})`);
        grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(drawX - 42, 54, 120, 138);

        ctx.fillStyle = `rgba(254, 249, 195, ${flick * 2.2})`;
        ctx.fillRect(drawX, 56, 36, 4);
      }
    }

    // Barely perceptible cosmic watcher eye silhouette in deep sky (Layer 3+)
    if (n.anomaly.watcherAlpha > 0.02) {
      const alpha = n.anomaly.watcherAlpha;
      const eyeX = width * 0.52;
      const eyeY = HEIGHT * 0.24;
      const openH = 18 + Math.sin(time * 0.6) * 4;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(eyeX - 110, eyeY);
      ctx.quadraticCurveTo(eyeX, eyeY - openH * 2.2, eyeX + 110, eyeY);
      ctx.quadraticCurveTo(eyeX, eyeY + openH * 2.2, eyeX - 110, eyeY);
      ctx.stroke();

      // Iris tracking Aetheria subtly
      const px = engine.player.x - cx;
      const lookX = Math.max(-24, Math.min(24, (px - eyeX) * 0.06));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.beginPath();
      ctx.ellipse(eyeX + lookX, eyeY, 16, openH * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(253, 224, 71, 0.6)';
      ctx.beginPath();
      ctx.arc(eyeX + lookX, eyeY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft memory tint (extremely subtle, preserves biome identity & bright contrast)
    if (n.currentBiomeTheme.liminalTint) {
      ctx.fillStyle = n.currentBiomeTheme.liminalTint;
      ctx.fillRect(0, 0, width, HEIGHT);
    }

    ctx.restore();
  }

  public drawNodes(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const cx = engine.cameraX;
    const width = engine.viewportWidth || WIDTH;
    const time = performance.now() / 1000;
    const nearId = engine.narrative.nearNode?.id;

    for (const node of engine.narrative.nodes) {
      const drawX = node.x - cx;
      if (drawX + node.w < -80 || drawX > width + 80) continue;
      if (node.kind === 'WHISPER_WALL') {
        this.drawWallChalkMark(ctx, drawX, node.y, time, node.pulseOffset);
        continue;
      }
      if (node.kind === 'FRAGMENT') {
        if (node.activated) continue;
        this.drawMemoryShard(ctx, drawX, node.y, node.w, node.h, time, node.pulseOffset, node.id === nearId);
        continue;
      }
      if (node.kind === 'EVENT' && node.eventType) {
        this.drawSpecialEventProp(ctx, node, drawX, time, node.id === nearId, engine.narrative.save.photoViews);
      }
    }
  }

  private drawWallChalkMark(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, offset: number) {
    const pulse = 0.25 + 0.2 * Math.sin(time * 2.2 + offset);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.5;
    // Tiny eerie tally / star mark etched near floor
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 8);
    ctx.lineTo(x + 6, y + 20);
    ctx.moveTo(x + 11, y + 7);
    ctx.lineTo(x + 12, y + 20);
    ctx.moveTo(x + 17, y + 9);
    ctx.lineTo(x + 19, y + 20);
    ctx.stroke();
    ctx.restore();
  }

  private drawMemoryShard(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number,
    offset: number,
    isNear: boolean
  ) {
    const bob = Math.sin(time * 3.2 + offset) * 5;
    const cx = x + w / 2;
    const cy = y + h / 2 + bob;

    ctx.save();
    ctx.shadowColor = isNear ? '#FDE047' : '#C084FC';
    ctx.shadowBlur = isNear ? 22 : 14;

    // Outer translucent diamond
    ctx.fillStyle = isNear ? 'rgba(254, 240, 138, 0.95)' : 'rgba(233, 213, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 11);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();

    // Inner bright core
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx + 3.5, cy);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 3.5, cy);
    ctx.closePath();
    ctx.fill();

    // Subtle orbit ring
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 13, 5, Math.sin(time + offset) * 0.4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  private drawSpecialEventProp(
    ctx: CanvasRenderingContext2D,
    node: NarrativeNode,
    x: number,
    time: number,
    isNear: boolean,
    photoViews: number
  ) {
    const y = node.y;
    const type: SpecialEventType = node.eventType!;
    ctx.save();

    if (isNear) {
      ctx.shadowColor = '#FDE047';
      ctx.shadowBlur = 14;
    }

    if (type === 'TELEVISOR') {
      // Vintage CRT television on stand
      ctx.fillStyle = '#27272A';
      ctx.fillRect(x, y + 6, 36, 26);
      ctx.strokeStyle = '#52525B';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y + 6, 36, 26);
      // Antennas
      ctx.beginPath();
      ctx.moveTo(x + 18, y + 6);
      ctx.lineTo(x + 8, y - 6);
      ctx.moveTo(x + 18, y + 6);
      ctx.lineTo(x + 28, y - 5);
      ctx.stroke();
      // Flickering screen
      const flick = 0.65 + 0.35 * Math.sin(time * 21 + node.pulseOffset);
      ctx.fillStyle = `rgba(186, 230, 253, ${flick})`;
      ctx.fillRect(x + 4, y + 10, 22, 18);
      // Tiny magical-girl silhouette inside TV
      ctx.fillStyle = '#312E81';
      ctx.beginPath();
      ctx.arc(x + 15, y + 18, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + 12, y + 21, 6, 6);
      // Scanline sweep
      const sy = y + 10 + ((time * 18) % 16);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(x + 4, sy, 22, 2);
      // Knobs
      ctx.fillStyle = '#A1A1AA';
      ctx.fillRect(x + 29, y + 12, 4, 4);
      ctx.fillRect(x + 29, y + 19, 4, 4);
      // Legs
      ctx.fillStyle = '#18181B';
      ctx.fillRect(x + 5, y + 32, 4, 6);
      ctx.fillRect(x + 27, y + 32, 4, 6);
    } else if (type === 'HABITACION' || type === 'PUERTA_TRES_GOLPES') {
      // Yellow-wallpaper floating doorway vignette
      ctx.fillStyle = '#FEF08A';
      ctx.globalAlpha = 0.25 + 0.08 * Math.sin(time * 3);
      ctx.fillRect(x - 6, y - 16, 48, 56);
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#EAB308';
      ctx.fillRect(x, y - 12, 36, 50);
      // White wooden door frame
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(x + 5, y - 6, 26, 44);
      ctx.fillStyle = type === 'HABITACION' ? '#1E1B4B' : '#F1F5F9';
      ctx.fillRect(x + 8, y - 3, 20, 41);

      if (type === 'HABITACION') {
        // Warm lamp glow and tiny sleeping bed silhouette
        ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
        ctx.beginPath();
        ctx.arc(x + 18, y + 10, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6D28D9';
        ctx.fillRect(x + 9, y + 27, 18, 8);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(x + 9, y + 24, 6, 4);
      } else {
        // Door panels & knob
        ctx.strokeStyle = '#CBD5E1';
        ctx.strokeRect(x + 11, y + 2, 14, 14);
        ctx.strokeRect(x + 11, y + 20, 14, 14);
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.arc(x + 24, y + 19, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'FOTOGRAFIA') {
      // Floating faded polaroid
      const bob = Math.sin(time * 2.4 + node.pulseOffset) * 3;
      ctx.translate(x + 16, y + 16 + bob);
      ctx.rotate(Math.sin(time * 1.4 + node.pulseOffset) * 0.08);
      ctx.fillStyle = '#F5F5F4';
      ctx.fillRect(-11, -13, 22, 26);
      ctx.fillStyle = '#44403C';
      ctx.fillRect(-8, -10, 16, 16);
      // Tiny silhouettes depending on photoViews
      const remaining = Math.max(0, 4 - photoViews);
      ctx.fillStyle = '#E7E5E4';
      ctx.beginPath();
      ctx.arc(0, -3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      if (remaining >= 2) {
        ctx.fillStyle = 'rgba(214,211,209,0.75)';
        ctx.beginPath();
        ctx.arc(-5, -2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (remaining >= 3) {
        ctx.fillStyle = 'rgba(214,211,209,0.6)';
        ctx.beginPath();
        ctx.arc(5, -2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'MENSAJE_PARED') {
      // Glowing chalk inscription plaque
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(x - 4, y + 4, 42, 28);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 4, y + 4, 42, 28);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(x + 2, y + 11, 24, 2);
      ctx.fillRect(x + 2, y + 17, 30, 2);
      ctx.fillRect(x + 2, y + 23, 18, 2);
    } else if (type === 'TRANSMISION') {
      // Analog tape recorder / radio beacon
      ctx.fillStyle = '#18181B';
      ctx.fillRect(x + 2, y + 10, 32, 24);
      ctx.strokeStyle = '#71717A';
      ctx.strokeRect(x + 2, y + 10, 32, 24);
      // Tape reels
      ctx.fillStyle = '#3F3F46';
      ctx.beginPath();
      ctx.arc(x + 12, y + 20, 5, 0, Math.PI * 2);
      ctx.arc(x + 24, y + 20, 5, 0, Math.PI * 2);
      ctx.fill();
      // Pulsing red REC LED
      const recOn = Math.sin(time * 6) > 0;
      if (recOn) {
        ctx.fillStyle = '#EF4444';
        ctx.shadowColor = '#EF4444';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x + 29, y + 14, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Signal waves
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.45)';
      ctx.beginPath();
      ctx.arc(x + 18, y + 6, 6 + (time * 12) % 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (type === 'RELOJ_INMOVIL') {
      // Floating stopped clock
      const cx = x + 18;
      const cy = y + 14;
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4C1D95';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Frozen hands at 03:17
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 8, cy);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 4, cy + 9);
      ctx.stroke();
      // Ghostly tick ripple expanding even though hands don't move
      const rr = 15 + ((time * 14) % 14);
      ctx.strokeStyle = `rgba(192, 132, 252, ${Math.max(0, 1 - (rr - 15) / 14) * 0.5})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  public drawCompanionStar(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    if (engine.player.isDead) return;
    const s = engine.narrative.star;
    const cx = engine.cameraX;
    const drawX = s.x - cx;
    const drawY = s.y;
    const time = performance.now() / 1000;

    ctx.save();

    // Stardust trail
    for (const p of s.stardust) {
      const a = p.life / p.maxLife;
      ctx.globalAlpha = a * 0.7;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - cx, p.y, 1.5 + a * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = s.flicker;
    const coreColor =
      s.mood === 'fallando' ? '#FDA4AF' : s.mood === 'distante' ? '#E9D5FF' : '#FEF08A';
    const glowColor =
      s.mood === 'fallando' ? '#F43F5E' : s.mood === 'distante' ? '#A855F7' : '#FDE047';

    // Subtle soft halo
    const grad = ctx.createRadialGradient(drawX, drawY, 1, drawX, drawY, 16);
    grad.addColorStop(0, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.45, glowColor);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(drawX, drawY, 16, 0, Math.PI * 2);
    ctx.fill();

    // 5-pointed magical star body
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(Math.sin(time * 2.2) * 0.25);
    ctx.fillStyle = coreColor;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 7.5 : 3.2;
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rare uncanny eye inside the star (Layer 4+ or high suspicion)
    if (s.eyeOpen > 0.1) {
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.2, 2.2 * s.eyeOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(0, 0, 0.9 * s.eyeOpen, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Brief whisper bubble above the star
    if (s.whisper && s.whisperTimer > 0) {
      const alpha = Math.min(1, s.whisperTimer / 45);
      ctx.globalAlpha = alpha * 0.92;
      ctx.font = 'italic 11px monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(s.whisper).width;
      const bx = drawX;
      const by = drawY - 22;
      ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
      ctx.fillRect(bx - tw / 2 - 6, by - 11, tw + 12, 16);
      ctx.strokeStyle = s.mood === 'fallando' ? 'rgba(244,63,94,0.45)' : 'rgba(253,224,71,0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - tw / 2 - 6, by - 11, tw + 12, 16);
      ctx.fillStyle = s.mood === 'fallando' ? '#FECDD3' : '#FEF9C3';
      ctx.fillText(s.whisper, bx, by);
    }

    ctx.restore();
  }

  public drawWhispersAndPrompt(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const cx = engine.cameraX;
    const width = engine.viewportWidth || WIDTH;

    ctx.save();
    // Floating world & screen whispers
    for (const w of engine.narrative.floatingWhispers) {
      const alpha = Math.min(1, (w.timer / w.maxTimer) * 2.2, w.timer / 40);
      ctx.globalAlpha = alpha * 0.9;
      ctx.font = 'italic 12px monospace';
      ctx.textAlign = 'center';
      const sx = w.screenSpace ? width / 2 : w.x - cx;
      const sy = w.screenSpace ? 68 : w.y;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillText(w.text, sx + 1, sy + 1);
      ctx.fillStyle = w.color;
      ctx.fillText(w.text, sx, sy);
    }

    // Subtle interact prompt above player when near a narrative node or NPC
    const prompt = engine.narrative.nearPrompt;
    if (prompt && !engine.narrative.isBlockingOverlay()) {
      const px = engine.player.x + engine.player.w / 2 - cx;
      const py = engine.player.y - 26;
      ctx.globalAlpha = 0.95;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      const tw = ctx.measureText(prompt.label).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(px - tw / 2 - 7, py - 11, tw + 14, 17);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px - tw / 2 - 7, py - 11, tw + 14, 17);
      ctx.fillStyle = '#FEF08A';
      ctx.fillText(prompt.label, px, py + 1);
    }

    ctx.restore();
  }

  public drawAnalogEffects(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const a = engine.narrative.anomaly;
    const width = engine.viewportWidth || WIDTH;
    const time = performance.now() / 1000;

    ctx.save();

    // Very subtle VHS scanlines during anomalies or deep layers
    const lineAlpha = Math.max(a.scanlineAlpha, engine.narrative.save.currentLayer >= 4 ? 0.035 : 0);
    if (lineAlpha > 0.01) {
      ctx.fillStyle = `rgba(0, 0, 0, ${lineAlpha})`;
      for (let y = 0; y < HEIGHT; y += 4) {
        ctx.fillRect(0, y, width, 1);
      }
    }

    // Single occasional VHS tracking bar during glitch burst
    if (a.glitchTimer > 0) {
      const barY = (Math.sin(time * 35) * 0.5 + 0.5) * HEIGHT;
      ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.22, a.scanlineAlpha)})`;
      ctx.fillRect(0, barY, width, 4 + Math.random() * 8);
      if (Math.abs(a.chromaticOffset) > 1.2) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.07)';
        ctx.fillRect(a.chromaticOffset, 0, width, HEIGHT);
      }
    }

    // Brief fluorescent dip
    if (a.flickerDarkness > 0.01) {
      ctx.fillStyle = `rgba(9, 9, 11, ${a.flickerDarkness})`;
      ctx.fillRect(0, 0, width, HEIGHT);
    }

    // Soft dread vignette only at Layer 3+ or during anomalies
    const vigAlpha = Math.min(0.36, Math.max(0, (engine.narrative.save.currentLayer - 2) * 0.09) + a.scanlineAlpha * 0.45);
    if (vigAlpha > 0.02) {
      const grad = ctx.createRadialGradient(width / 2, HEIGHT / 2, HEIGHT * 0.35, width / 2, HEIGHT / 2, width * 0.72);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(2, 6, 23, ${vigAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, HEIGHT);
    }

    ctx.restore();
  }

  public drawHUDNarrativeHint(ctx: CanvasRenderingContext2D, engine: GameEngine) {
    const width = engine.viewportWidth || WIDTH;
    const snap = engine.narrative.getSnapshot();
    const biomeSubtitle = snap.biomeSubtitle;
    ctx.save();
    ctx.fillStyle = 'rgba(9, 9, 11, 0.38)';
    ctx.fillRect(0, 36, width, 18);

    ctx.textAlign = 'right';
    ctx.font = 'italic 10px monospace';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.fillText(biomeSubtitle, width - 20, 48);

    ctx.textAlign = 'left';
    ctx.font = '10px monospace';
    ctx.fillStyle = snap.layer >= 4 ? 'rgba(253, 164, 175, 0.85)' : 'rgba(254, 240, 138, 0.82)';
    ctx.fillText(`CAPA ${snap.layer} · ${snap.layerName.toUpperCase()}  |  MEMORIA ${snap.discoveredCount}/${snap.totalFragments}`, 20, 48);
    ctx.restore();
  }
}

export function createBiomeNarrativeNodes(params: {
  world: number;
  startX: number;
  endX: number;
  tiles: number[][];
  rows: number;
  eventOrderOffset: number;
}): NarrativeNode[] {
  const { world, startX, endX, tiles, rows, eventOrderOffset } = params;
  const nodes: NarrativeNode[] = [];

  const findSurfaceY = (col: number): number | null => {
    if (col < 0 || col >= tiles[0].length) return null;
    for (let y = 2; y < rows - 1; y++) {
      // TileType.GROUND = 1, TileType.EMPTY = 0
      if (tiles[y][col] === 0 && tiles[y + 1][col] === 1) {
        return y;
      }
    }
    return null;
  };

  const findSafeCol = (preferred: number): { col: number; row: number } | null => {
    for (let delta = 0; delta < 22; delta++) {
      const candidates = delta === 0 ? [preferred] : [preferred + delta, preferred - delta];
      for (const c of candidates) {
        if (c < startX + 16 || c > endX - 28) continue;
        const row = findSurfaceY(c);
        if (row !== null) {
          // Ensure not colliding with calderos or blocks directly above
          const aboveClear = row >= 2 && tiles[row - 1][c] === 0;
          if (aboveClear) return { col: c, row };
        }
      }
    }
    return null;
  };

  // Place 2 memory shard fragments per biome
  const span = endX - startX;
  const fragPositions = [startX + Math.floor(span * 0.24), startX + Math.floor(span * 0.68)];
  fragPositions.forEach((pref, idx) => {
    const pos = findSafeCol(pref);
    if (pos) {
      nodes.push({
        id: `frag_w${world}_${idx}_${Math.floor(Math.random() * 9999)}`,
        kind: 'FRAGMENT',
        x: pos.col * TILE_SIZE,
        y: (pos.row - 1) * TILE_SIZE + 8,
        w: 28,
        h: 28,
        world,
        activated: false,
        viewCount: 0,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }
  });

  // Place 1 special narrative event per biome (rotates cleanly through all 7 events)
  const eventPool: SpecialEventType[] = [
    'TELEVISOR',
    'MENSAJE_PARED',
    'FOTOGRAFIA',
    'RELOJ_INMOVIL',
    'HABITACION',
    'TRANSMISION',
    'PUERTA_TRES_GOLPES',
  ];
  const eventType = eventPool[(world - 1 + eventOrderOffset) % eventPool.length];
  const eventPos = findSafeCol(startX + Math.floor(span * 0.48));
  if (eventPos) {
    nodes.push({
      id: `evt_w${world}_${eventType}_${Math.floor(Math.random() * 9999)}`,
      kind: 'EVENT',
      x: eventPos.col * TILE_SIZE,
      y: (eventPos.row - 1) * TILE_SIZE - 4,
      w: 36,
      h: 40,
      world,
      eventType,
      activated: false,
      revisitable: true,
      viewCount: 0,
      pulseOffset: Math.random() * Math.PI * 2,
    });
  }

  // Place 1 subtle wall whisper trigger per biome
  const whisperPos = findSafeCol(startX + Math.floor(span * 0.84));
  if (whisperPos) {
    nodes.push({
      id: `wall_w${world}_${Math.floor(Math.random() * 9999)}`,
      kind: 'WHISPER_WALL',
      x: whisperPos.col * TILE_SIZE,
      y: whisperPos.row * TILE_SIZE - 6,
      w: 24,
      h: 24,
      world,
      activated: false,
      autoTriggered: false,
      viewCount: 0,
      pulseOffset: Math.random() * Math.PI * 2,
    });
  }

  return nodes;
}
