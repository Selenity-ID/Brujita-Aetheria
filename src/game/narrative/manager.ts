import {
  BIOME_MEMORY_THEMES,
  EPILOGUE_BEATS,
  GAMEOVER_LINES_BY_LAYER,
  LAYER_NAMES,
  LORE_FRAGMENTS,
  NPC_DIALOGUES_BY_LAYER,
  PLAYER_DIRECT_WHISPERS,
  PROLOGUE_BEATS,
  SPECIAL_EVENTS,
  STAR_WHISPERS_BY_MOOD,
  WALL_WHISPER_POOL,
  computeMysteryLayer,
} from './loreDatabase';
import {
  AnomalyState,
  BiomeMemoryTheme,
  CompanionStarState,
  FloatingWhisper,
  LoreFragment,
  MysteryLayer,
  NarrativeNode,
  NarrativeSaveData,
  NarrativeSnapshot,
  OverlayMode,
  SpecialEventType,
  ToastNotice,
} from './types';

const STORAGE_KEY = 'brujita_aetheria_narrative_v1';

function createDefaultSave(): NarrativeSaveData {
  return {
    attempts: 0,
    furthestWorld: 1,
    discoveredFragmentIds: [],
    contradictedIds: [],
    seenEventIds: [],
    photoViews: 0,
    npcInteractions: 0,
    bossDefeats: 0,
    totalDeaths: 0,
    currentLayer: 1,
    prologueSeen: false,
    endingSeen: false,
    starSuspicion: 0,
    lastBiomeSeen: '',
    lastPlayedAt: new Date().toISOString(),
    memoryEraseAttempts: 0,
  };
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class NarrativeManager {
  public save: NarrativeSaveData;
  public nodes: NarrativeNode[] = [];
  public overlay: OverlayMode = { type: 'NONE' };
  public toast: ToastNotice | null = null;
  public floatingWhispers: FloatingWhisper[] = [];
  public nearPrompt: { label: string; kind: NarrativeNode['kind'] | 'NPC' } | null = null;
  public nearNode: NarrativeNode | null = null;
  public nearNpc: any | null = null;
  public memoryEraseWhisper: string | null = null;
  public currentBiomeTheme: BiomeMemoryTheme = BIOME_MEMORY_THEMES[0];
  private biomeThemeByWorld: Record<number, BiomeMemoryTheme> = {};

  public star: CompanionStarState = {
    x: 20,
    y: 90,
    targetX: 20,
    targetY: 90,
    flicker: 1,
    mood: 'protectora',
    eyeOpen: 0,
    pauseTimer: 0,
    haloAlpha: 0.7,
    angle: 0,
    stardust: [],
    whisper: null,
    whisperTimer: 0,
  };

  public anomaly: AnomalyState = {
    intensity: 0.04,
    glitchTimer: 0,
    scanlineAlpha: 0,
    chromaticOffset: 0,
    watcherAlpha: 0,
    skyStarFactor: 1,
    flickerDarkness: 0,
    silenceTimer: 0,
    freezeAnimals: false,
  };

  private whisperCooldown = 420;
  private starWhisperCooldown = 540;
  private anomalyTimer = 600;
  private freezeTimer = 0;
  private lastWorldSeen = 0;
  private npcLineCursor = 0;
  private dirty = true;
  private cachedSnapshot: NarrativeSnapshot | null = null;
  private onSoundCue: ((cue: 'knock' | 'static' | 'chime' | 'chime_eerie' | 'pulse' | 'shutter') => void) | null = null;

  constructor() {
    this.save = this.loadSave();
  }

  public setSoundCueHandler(
    fn: (cue: 'knock' | 'static' | 'chime' | 'chime_eerie' | 'pulse' | 'shutter') => void
  ) {
    this.onSoundCue = fn;
  }

  private emitSound(cue: 'knock' | 'static' | 'chime' | 'chime_eerie' | 'pulse' | 'shutter') {
    if (this.onSoundCue) this.onSoundCue(cue);
  }

  private loadSave(): NarrativeSaveData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultSave(),
        ...parsed,
        discoveredFragmentIds: Array.isArray(parsed.discoveredFragmentIds) ? parsed.discoveredFragmentIds : [],
        contradictedIds: Array.isArray(parsed.contradictedIds) ? parsed.contradictedIds : [],
        seenEventIds: Array.isArray(parsed.seenEventIds) ? parsed.seenEventIds : [],
      };
    } catch {
      return createDefaultSave();
    }
  }

  private persist() {
    try {
      this.save.lastPlayedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.save));
    } catch {
      // ignore storage quota / privacy errors
    }
    this.dirty = true;
  }

  private recalculateLayer() {
    const newLayer = computeMysteryLayer({
      discoveredCount: this.save.discoveredFragmentIds.length,
      seenEventsCount: this.save.seenEventIds.length,
      attempts: this.save.attempts,
      furthestWorld: this.save.furthestWorld,
      bossDefeats: this.save.bossDefeats,
      contradictionCount: this.save.contradictedIds.length,
    });

    if (newLayer > this.save.currentLayer) {
      this.save.currentLayer = newLayer;
      this.anomaly.glitchTimer = 28;
      this.emitSound('pulse');
      this.pushFloatingWhisper(`— ${LAYER_NAMES[newLayer].toUpperCase()} —`, 0, 0, true, '#C084FC', 210);
    } else {
      this.save.currentLayer = newLayer;
    }

    this.updateStarMood();
    this.dirty = true;
  }

  private updateStarMood() {
    const layer = this.save.currentLayer;
    const susp = this.save.starSuspicion;
    if (layer >= 5 || susp >= 58) {
      this.star.mood = 'fallando';
    } else if (layer >= 4 || susp >= 36) {
      this.star.mood = 'distante';
    } else if (layer >= 2 || susp >= 16) {
      this.star.mood = 'observadora';
    } else {
      this.star.mood = 'protectora';
    }
  }

  public isBlockingOverlay(): boolean {
    return this.overlay.type === 'PROLOGUE' || this.overlay.type === 'EVENT' || this.overlay.type === 'EPILOGUE';
  }

  public onNewRun(nodesFromLevel: NarrativeNode[]) {
    this.save.attempts++;
    this.nodes = nodesFromLevel;
    this.assignBiomeThemes();
    this.lastWorldSeen = 0;
    this.floatingWhispers = [];
    this.toast = null;
    this.nearNode = null;
    this.nearNpc = null;
    this.nearPrompt = null;
    this.memoryEraseWhisper = null;

    this.star.x = 24;
    this.star.y = 85;
    this.star.stardust = [];
    this.star.whisper = null;
    this.star.whisperTimer = 0;

    this.recalculateLayer();
    this.persist();

    if (!this.save.prologueSeen) {
      this.overlay = { type: 'PROLOGUE', beatIndex: 0, isReplay: false, attempt: this.save.attempts };
      this.save.prologueSeen = true;
      this.persist();
    } else {
      this.overlay = { type: 'NONE' };
      // Returning players get a brief chilling welcome whisper
      const line =
        this.save.attempts >= 4
          ? `«Bienvenida de nuevo, Aetheria. Intento #${this.save.attempts}.»`
          : '«Bienvenida de nuevo, Aetheria. Esta vez intenta recordar.»';
      this.pushStarWhisper(line, 240);
      if (this.save.currentLayer >= 3) {
        this.anomaly.glitchTimer = 18;
        this.emitSound('static');
      }
    }

    this.dirty = true;
  }

  public replayPrologue() {
    this.overlay = { type: 'PROLOGUE', beatIndex: 0, isReplay: true, attempt: Math.max(1, this.save.attempts) };
    this.dirty = true;
  }

  public onRespawn(nodesFromLevel: NarrativeNode[]) {
    this.nodes = nodesFromLevel;
    this.assignBiomeThemes();
    this.nearNode = null;
    this.nearNpc = null;
    this.nearPrompt = null;
    this.star.x = 24;
    this.star.y = 85;
    this.floatingWhispers = [];
    if (this.save.currentLayer >= 2) {
      this.pushStarWhisper('«El pasillo volvió a cerrarse detrás de ti.»', 200);
    }
    this.dirty = true;
  }

  private assignBiomeThemes() {
    this.biomeThemeByWorld = {};
    // Always preserve bright/magical contrast: mix calmer memory themes with liminal ones
    const pool = [...BIOME_MEMORY_THEMES];
    for (let w = 1; w <= 6; w++) {
      if (w === 1 && this.save.currentLayer === 1) {
        this.biomeThemeByWorld[w] = BIOME_MEMORY_THEMES[3]; // peaceful impossible garden first
      } else {
        const idx = Math.floor(Math.random() * pool.length);
        this.biomeThemeByWorld[w] = pool[idx];
      }
    }
    this.currentBiomeTheme = this.biomeThemeByWorld[1] || BIOME_MEMORY_THEMES[0];
  }

  public getBiomeTheme(world: number): BiomeMemoryTheme {
    return this.biomeThemeByWorld[world] || this.currentBiomeTheme || BIOME_MEMORY_THEMES[0];
  }

  public onWorldEntered(world: number, biomeName: string) {
    if (world === this.lastWorldSeen) return;
    this.lastWorldSeen = world;
    this.currentBiomeTheme = this.getBiomeTheme(world);
    this.save.lastBiomeSeen = biomeName;

    if (world > this.save.furthestWorld) {
      this.save.furthestWorld = world;
      if (world >= 2 && this.save.attempts >= 2) {
        this.pushFloatingWhisper('«Esta vez llegaste más lejos.»', 0, 0, true, '#FDE047', 220);
      }
    }

    this.recalculateLayer();
    this.persist();
  }

  public onBlockHit() {
    // Very subtle occasional echo when hitting blocks — never interrupts gameplay
    if (Math.random() < 0.08 && !this.toast) {
      const whisper = pickRandom(
        this.save.currentLayer >= 3
          ? ['Alguien guardó ese deseo antes que tú.', 'Ese sonido ya se repitió demasiado.', '¿Por qué sigue brillando?']
          : ['Una chispa recuerda una risa lejana.', 'El aire huele a tiza y estrellas.']
      );
      this.pushFloatingWhisper(whisper, 0, 0, true, '#E9D5FF', 160);
    }
  }

  public onRiftEntered(world: number) {
    if (this.save.currentLayer >= 2) {
      this.anomaly.glitchTimer = 24;
      this.emitSound('static');
      this.pushStarWhisper(
        world >= 3 ? '«Las grietas no cambian de mundo. Solo de archivo.»' : '«Espera… este atajo huele a papel amarillo.»',
        210
      );
    }
  }

  public onBossDefeated(world: number) {
    this.save.bossDefeats++;
    this.recalculateLayer();
    this.persist();
    // Unlock a rich fragment toast after defeating a guardian shadow
    const frag = this.selectNextFragment(Math.min(5, Math.max(this.save.currentLayer, world >= 4 ? 4 : 2)) as MysteryLayer);
    if (frag) {
      this.unlockFragment(frag, true);
    }
  }

  public onPlayerDeath() {
    this.save.totalDeaths++;
    this.recalculateLayer();
    this.persist();
    if (this.save.currentLayer >= 2) {
      this.emitSound('static');
    }
  }

  public onGameWon() {
    this.save.endingSeen = true;
    this.save.furthestWorld = Math.max(this.save.furthestWorld, 6);
    this.recalculateLayer();
    this.persist();
    this.overlay = {
      type: 'EPILOGUE',
      beatIndex: 0,
      attempt: Math.max(1, this.save.attempts),
      discoveredCount: this.save.discoveredFragmentIds.length,
      totalCount: LORE_FRAGMENTS.length,
    };
    this.emitSound('pulse');
    this.dirty = true;
  }

  public advanceOverlay() {
    if (this.overlay.type === 'PROLOGUE') {
      const next = this.overlay.beatIndex + 1;
      if (next >= PROLOGUE_BEATS.length) {
        this.overlay = { type: 'NONE' };
        this.pushStarWhisper('«Bienvenida de nuevo, Aetheria. Esta vez intenta recordar.»', 240);
      } else {
        this.overlay = { ...this.overlay, beatIndex: next };
        const beat = PROLOGUE_BEATS[next];
        if (beat.playKnock) this.emitSound('knock');
        if (beat.playStatic) this.emitSound('static');
      }
      this.dirty = true;
    } else if (this.overlay.type === 'EPILOGUE') {
      const next = this.overlay.beatIndex + 1;
      if (next >= EPILOGUE_BEATS.length) {
        this.overlay = { type: 'NONE' };
      } else {
        this.overlay = { ...this.overlay, beatIndex: next };
        const beat = EPILOGUE_BEATS[next];
        if (beat.playStatic) this.emitSound('static');
      }
      this.dirty = true;
    } else if (this.overlay.type === 'EVENT') {
      this.overlay = { type: 'NONE' };
      this.dirty = true;
    }
  }

  public closeOverlay() {
    this.overlay = { type: 'NONE' };
    this.dirty = true;
  }

  public selectNextFragment(maxLayer?: MysteryLayer): LoreFragment | null {
    const cap = maxLayer ?? Math.min(5, this.save.currentLayer + 1) as MysteryLayer;
    const eligible = LORE_FRAGMENTS.filter((f) => f.layer <= cap);
    const unseen = eligible.filter((f) => !this.save.discoveredFragmentIds.includes(f.id));
    if (unseen.length > 0) {
      // Favor fragments closest to current layer so progression feels cohesive
      const current = unseen.filter((f) => f.layer === this.save.currentLayer);
      return current.length > 0 ? pickRandom(current) : pickRandom(unseen);
    }

    // Look for eligible contradictions on previously discovered fragments
    const contradictable = LORE_FRAGMENTS.filter(
      (f) =>
        f.altLines &&
        this.save.discoveredFragmentIds.includes(f.id) &&
        !this.save.contradictedIds.includes(f.id) &&
        this.save.currentLayer >= f.layer + 1
    );
    if (contradictable.length > 0) return pickRandom(contradictable);

    return pickRandom(eligible.length > 0 ? eligible : LORE_FRAGMENTS);
  }

  public unlockFragment(fragment: LoreFragment, allowContradiction = false) {
    const alreadySeen = this.save.discoveredFragmentIds.includes(fragment.id);
    let isContradiction = false;

    if (!alreadySeen) {
      this.save.discoveredFragmentIds.push(fragment.id);
    } else if (allowContradiction && fragment.altLines && !this.save.contradictedIds.includes(fragment.id)) {
      this.save.contradictedIds.push(fragment.id);
      isContradiction = true;
    }

    if (fragment.starSuspicionDelta) {
      this.save.starSuspicion = Math.max(0, Math.min(100, this.save.starSuspicion + fragment.starSuspicionDelta));
    }

    const lines = isContradiction && fragment.altLines ? fragment.altLines : fragment.lines;
    const text = lines.join(' ');
    const unsettling = isContradiction || fragment.layer >= 3 || fragment.category === 'entidad' || fragment.category === 'estrella';

    this.toast = {
      id: `${fragment.id}_${Date.now()}`,
      title: isContradiction ? `${fragment.title} (alterado)` : fragment.title,
      speaker: fragment.speaker,
      text,
      category: fragment.category,
      isContradiction,
      timer: 380,
      maxTimer: 380,
    };

    this.emitSound(unsettling ? 'chime_eerie' : 'chime');
    if (unsettling) {
      this.anomaly.glitchTimer = Math.max(this.anomaly.glitchTimer, 18);
    }

    this.recalculateLayer();
    this.persist();
  }

  public triggerSpecialEvent(eventType: SpecialEventType, node?: NarrativeNode) {
    const def = SPECIAL_EVENTS[eventType];
    if (!def) return;

    if (!this.save.seenEventIds.includes(def.id)) {
      this.save.seenEventIds.push(def.id);
    }

    let lines = [...def.lines];
    let photoFiguresRemaining: number | undefined;
    let dynamicMeta: string | undefined;

    if (eventType === 'FOTOGRAFIA') {
      this.save.photoViews++;
      const view = this.save.photoViews;
      photoFiguresRemaining = Math.max(0, 4 - view);
      if (view >= 2 && def.altLinesByView) {
        const idx = Math.min(view - 2, def.altLinesByView.length - 1);
        lines = def.altLinesByView[idx];
      }
      dynamicMeta =
        photoFiguresRemaining > 0
          ? `FIGURAS VISIBLES: ${photoFiguresRemaining} / 3`
          : 'FIGURAS VISIBLES: SOLO AETHERIA';
      this.emitSound('shutter');
    } else if (eventType === 'MENSAJE_PARED') {
      if (this.save.attempts <= 1 && this.save.furthestWorld <= 1) {
        lines = [
          'Escrito con tiza pálida en la superficie del recuerdo:',
          '«Esta vez llegaste más lejos.»',
          'No entiendes a qué se refiere. Es tu primera vez aquí… ¿verdad?',
        ];
      } else {
        lines = [
          'Escrito con tiza pálida en la superficie del recuerdo:',
          '«Esta vez llegaste más lejos.»',
          `Debajo, más pequeño: «Intento registrado: #${this.save.attempts}».`,
        ];
      }
      this.emitSound('chime_eerie');
    } else if (eventType === 'TRANSMISION') {
      if (node && node.viewCount >= 1 && def.altLinesByView) {
        lines = def.altLinesByView[0];
      }
      dynamicMeta = `RECONSTRUCCIÓN #${this.save.attempts} · CAPA ${this.save.currentLayer}`;
      this.emitSound('static');
    } else if (eventType === 'PUERTA_TRES_GOLPES') {
      this.emitSound('knock');
    } else if (eventType === 'TELEVISOR') {
      if (node && node.viewCount >= 1 && def.altLinesByView) {
        lines = def.altLinesByView[0];
      }
      this.emitSound('static');
    } else if (eventType === 'HABITACION') {
      if (node && node.viewCount >= 1 && def.altLinesByView) {
        lines = def.altLinesByView[0];
      }
      this.emitSound('pulse');
    } else {
      this.emitSound('chime_eerie');
    }

    if (def.starSuspicionDelta) {
      this.save.starSuspicion = Math.max(0, Math.min(100, this.save.starSuspicion + def.starSuspicionDelta));
    }

    this.anomaly.glitchTimer = Math.round(28 + def.anomalyBurst * 24);
    this.anomaly.watcherAlpha = Math.max(this.anomaly.watcherAlpha, this.save.currentLayer >= 3 ? 0.3 : 0.12);
    this.anomaly.silenceTimer = Math.max(this.anomaly.silenceTimer, 180);

    if (node) {
      node.activated = true;
      node.viewCount++;
    }

    this.overlay = {
      type: 'EVENT',
      event: def,
      lines,
      viewCount: node ? node.viewCount : 1,
      photoFiguresRemaining,
      dynamicMeta,
    };

    this.recalculateLayer();
    this.persist();
  }

  public interactNearest(): boolean {
    if (this.isBlockingOverlay()) return false;

    if (this.nearNode) {
      const node = this.nearNode;
      if (node.kind === 'FRAGMENT') {
        const frag =
          (node.fragmentId ? LORE_FRAGMENTS.find((f) => f.id === node.fragmentId) : undefined) ||
          this.selectNextFragment();
        if (frag) {
          this.unlockFragment(frag, true);
        }
        node.activated = true;
        node.viewCount++;
        return true;
      }
      if (node.kind === 'EVENT' && node.eventType) {
        this.triggerSpecialEvent(node.eventType, node);
        return true;
      }
    }

    if (this.nearNpc) {
      this.interactWithNpc(this.nearNpc);
      return true;
    }

    return false;
  }

  public interactWithNpc(npc: any) {
    this.save.npcInteractions++;
    const layer = this.save.currentLayer;
    const pool = NPC_DIALOGUES_BY_LAYER[layer];
    const line = pool[this.npcLineCursor % pool.length];
    this.npcLineCursor++;

    this.toast = {
      id: `npc_${Date.now()}`,
      title: npc.type === 'NPC_FAIRY' ? 'Hada del Recuerdo' : 'Rana del Jardín',
      speaker: 'Desconocido',
      text: line,
      category: layer >= 3 ? 'entidad' : 'recuerdo',
      timer: 300,
      maxTimer: 300,
    };

    this.emitSound(layer >= 3 ? 'chime_eerie' : 'chime');
    if (layer >= 3) {
      this.anomaly.glitchTimer = Math.max(this.anomaly.glitchTimer, 10);
    }
    this.persist();
  }

  public attemptEraseMemory() {
    this.save.memoryEraseAttempts++;
    const line =
      this.save.memoryEraseAttempts === 1
        ? 'No puedes borrar un archivo que también te está leyendo.'
        : '…el intento de borrado también quedó guardado.';
    this.memoryEraseWhisper = line;
    this.emitSound('static');
    this.persist();
  }

  public pushFloatingWhisper(
    text: string,
    x: number,
    y: number,
    screenSpace = false,
    color = 'rgba(254, 240, 138, 0.85)',
    duration = 210
  ) {
    if (this.floatingWhispers.length >= 4) {
      this.floatingWhispers.shift();
    }
    this.floatingWhispers.push({ text, x, y, timer: duration, maxTimer: duration, color, screenSpace });
  }

  public pushStarWhisper(text: string, duration = 220) {
    this.star.whisper = text;
    this.star.whisperTimer = duration;
  }

  public update(params: {
    playerX: number;
    playerY: number;
    playerW: number;
    playerH: number;
    facingRight: boolean;
    cameraX: number;
    viewportWidth: number;
    world: number;
    biomeName: string;
    entities: any[];
    isPlaying: boolean;
  }) {
    if (!params.isPlaying) return;

    this.onWorldEntered(params.world, params.biomeName);

    // Toast fade
    if (this.toast) {
      this.toast.timer--;
      if (this.toast.timer <= 0) {
        this.toast = null;
        this.dirty = true;
      }
    }

    // Floating whispers fade
    for (let i = this.floatingWhispers.length - 1; i >= 0; i--) {
      const w = this.floatingWhispers[i];
      w.timer--;
      if (!w.screenSpace) w.y -= 0.14;
      if (w.timer <= 0) this.floatingWhispers.splice(i, 1);
    }

    // Update companion star
    this.updateStar(params.playerX, params.playerY, params.playerW, params.facingRight);

    // Update anomalies (gentle contrast: mostly calm, occasionally unsettling)
    this.updateAnomalies();

    // Check proximity to narrative nodes & NPCs
    this.nearNode = null;
    this.nearNpc = null;
    this.nearPrompt = null;

    const px = params.playerX + params.playerW / 2;
    const py = params.playerY + params.playerH / 2;

    for (const node of this.nodes) {
      const nx = node.x + node.w / 2;
      const ny = node.y + node.h / 2;
      const dist = Math.hypot(px - nx, py - ny);

      // Wall whispers trigger automatically once when passing close
      if (node.kind === 'WHISPER_WALL' && !node.autoTriggered && dist < 130) {
        node.autoTriggered = true;
        const text =
          node.whisperText ||
          (this.save.currentLayer >= 4 && Math.random() < 0.35
            ? pickRandom(PLAYER_DIRECT_WHISPERS)
            : pickRandom(WALL_WHISPER_POOL));
        this.pushFloatingWhisper(text, node.x, node.y - 26, false, '#FEF08A', 220);
        if (this.save.currentLayer >= 3) {
          this.anomaly.watcherAlpha = Math.max(this.anomaly.watcherAlpha, 0.22);
        }
        continue;
      }

      if (node.kind === 'FRAGMENT' && node.activated) continue;

      if (dist < 62 && (!this.nearNode || dist < Math.hypot(px - (this.nearNode.x + this.nearNode.w / 2), py - (this.nearNode.y + this.nearNode.h / 2)))) {
        this.nearNode = node;
        if (node.kind === 'FRAGMENT') {
          this.nearPrompt = { label: 'Recuerdo [E / ↓]', kind: 'FRAGMENT' };
        } else if (node.kind === 'EVENT' && node.eventType) {
          const def = SPECIAL_EVENTS[node.eventType];
          this.nearPrompt = {
            label: `${node.activated ? 'Volver a ver' : 'Examinar'} ${def?.title ?? ''} [E / ↓]`,
            kind: 'EVENT',
          };
        }
      }
    }

    if (!this.nearNode) {
      for (const e of params.entities) {
        if (e.type === 'NPC_FAIRY' || e.type === 'NPC_FROG') {
          const dist = Math.hypot(px - (e.x + e.w / 2), py - (e.y + e.h / 2));
          if (dist < 58) {
            this.nearNpc = e;
            this.nearPrompt = { label: 'Escuchar [E / ↓]', kind: 'NPC' };
            break;
          }
        }
      }
    }

    // Periodic ambient whispers
    this.whisperCooldown--;
    if (this.whisperCooldown <= 0 && !this.isBlockingOverlay()) {
      const layer = this.save.currentLayer;
      const chance = layer === 1 ? 0.22 : layer === 2 ? 0.45 : layer === 3 ? 0.62 : 0.78;
      if (Math.random() < chance) {
        const useDirect = layer >= 4 && Math.random() < 0.25;
        const pool = useDirect
          ? PLAYER_DIRECT_WHISPERS
          : Math.random() < 0.55
            ? this.currentBiomeTheme.ambientWhisperPool
            : WALL_WHISPER_POOL;
        this.pushFloatingWhisper(pickRandom(pool), 0, 0, true, useDirect ? '#FCA5A5' : 'rgba(226, 232, 240, 0.8)', 220);
      }
      this.whisperCooldown = 520 + Math.floor(Math.random() * 480);
    }

    // Periodic star whispers
    this.starWhisperCooldown--;
    if (this.starWhisperCooldown <= 0 && !this.isBlockingOverlay() && !this.star.whisper) {
      if (Math.random() < 0.5) {
        const pool = STAR_WHISPERS_BY_MOOD[this.star.mood];
        this.pushStarWhisper(pickRandom(pool), 200);
      }
      this.starWhisperCooldown = 620 + Math.floor(Math.random() * 460);
    }
  }

  private updateStar(px: number, py: number, pw: number, facingRight: boolean) {
    const s = this.star;
    s.angle += 0.035;

    if (s.whisperTimer > 0) {
      s.whisperTimer--;
      if (s.whisperTimer <= 0) s.whisper = null;
    }

    // Occasionally pause eerily behind Aetheria at higher layers
    if (s.pauseTimer > 0) {
      s.pauseTimer--;
    } else if (this.save.currentLayer >= 3 && Math.random() < 0.0012) {
      s.pauseTimer = 55 + Math.floor(Math.random() * 45);
    }

    const offsetX = facingRight ? -26 : pw + 26;
    const hoverY = Math.sin(s.angle * 1.4) * 9 - 22;
    s.targetX = px + offsetX;
    s.targetY = py + hoverY;

    if (s.pauseTimer <= 0) {
      const followRate = s.mood === 'distante' ? 0.032 : s.mood === 'fallando' ? 0.025 : 0.065;
      s.x += (s.targetX - s.x) * followRate;
      s.y += (s.targetY - s.y) * followRate;
    }

    // Subtle flicker
    const baseFlicker = s.mood === 'fallando' ? 0.65 + Math.random() * 0.35 : s.mood === 'distante' ? 0.8 + Math.sin(s.angle * 4) * 0.15 : 0.92 + Math.sin(s.angle * 2) * 0.08;
    s.flicker = this.anomaly.glitchTimer > 0 ? (Math.random() < 0.45 ? 0.15 : 1) : baseFlicker;

    // Rare uncanny eye reveal inside the star at Layer 4+ or high suspicion
    const canShowEye = this.save.currentLayer >= 4 || this.save.starSuspicion >= 45;
    if (canShowEye && (this.anomaly.glitchTimer > 6 || Math.random() < 0.0022)) {
      s.eyeOpen = Math.min(1, s.eyeOpen + 0.25);
    } else {
      s.eyeOpen = Math.max(0, s.eyeOpen - 0.06);
    }

    // Stardust trail
    if (Math.random() < (s.flicker > 0.4 ? 0.28 : 0.06)) {
      s.stardust.push({
        x: s.x + (Math.random() - 0.5) * 6,
        y: s.y + (Math.random() - 0.5) * 6,
        life: 32,
        maxLife: 32,
        color: s.mood === 'fallando' ? '#FDA4AF' : s.mood === 'distante' ? '#C4B5FD' : '#FEF08A',
      });
    }
    for (let i = s.stardust.length - 1; i >= 0; i--) {
      s.stardust[i].life--;
      s.stardust[i].y += 0.22;
      if (s.stardust[i].life <= 0) s.stardust.splice(i, 1);
    }
  }

  private updateAnomalies() {
    const layer = this.save.currentLayer;
    const a = this.anomaly;

    a.intensity = (layer - 1) * 0.18 + (this.currentBiomeTheme.hasFluorescentHints ? 0.06 : 0);

    // Night sky loses stars progressively as mystery deepens
    const targetStars = layer === 1 ? 1 : layer === 2 ? 0.65 : layer === 3 ? 0.38 : layer === 4 ? 0.16 : 0.08;
    a.skyStarFactor += (targetStars - a.skyStarFactor) * 0.008;

    if (a.glitchTimer > 0) {
      a.glitchTimer--;
      a.scanlineAlpha = 0.12 + Math.random() * 0.1;
      a.chromaticOffset = (Math.random() - 0.5) * 6;
      a.flickerDarkness = Math.random() < 0.25 ? 0.14 : 0.03;
    } else {
      a.scanlineAlpha *= 0.85;
      a.chromaticOffset *= 0.7;
      a.flickerDarkness *= 0.8;
    }

    if (a.watcherAlpha > 0) {
      a.watcherAlpha = Math.max(0, a.watcherAlpha - 0.002);
    }

    if (a.silenceTimer > 0) {
      a.silenceTimer--;
    }

    if (this.freezeTimer > 0) {
      this.freezeTimer--;
      a.freezeAnimals = true;
    } else {
      a.freezeAnimals = false;
    }

    this.anomalyTimer--;
    if (this.anomalyTimer <= 0) {
      const chance = layer === 1 ? 0.06 : layer === 2 ? 0.22 : layer === 3 ? 0.38 : 0.55;
      if (Math.random() < chance) {
        const roll = Math.random();
        if (roll < 0.32) {
          a.glitchTimer = 14 + Math.floor(Math.random() * 14);
          this.emitSound('static');
        } else if (roll < 0.58 && layer >= 3) {
          a.watcherAlpha = 0.24 + layer * 0.05;
          this.emitSound('pulse');
        } else if (roll < 0.8 && layer >= 2) {
          this.freezeTimer = 120 + Math.floor(Math.random() * 90);
        } else {
          a.silenceTimer = 180 + Math.floor(Math.random() * 150);
        }
      }
      this.anomalyTimer = 420 + Math.floor(Math.random() * 520);
    }
  }

  public getSnapshot(): NarrativeSnapshot {
    const promptKey = this.nearPrompt ? this.nearPrompt.label : '';
    const toastKey = this.toast ? this.toast.id : '';
    if (!this.dirty && this.cachedSnapshot && this.cachedSnapshot.toast?.id === (toastKey || undefined) && (this.cachedSnapshot.nearPrompt?.label ?? '') === promptKey) {
      return this.cachedSnapshot;
    }

    const archiveEntries = this.save.discoveredFragmentIds
      .map((id) => LORE_FRAGMENTS.find((f) => f.id === id))
      .filter((f): f is LoreFragment => Boolean(f))
      .map((fragment) => ({
        fragment,
        contradicted: this.save.contradictedIds.includes(fragment.id),
      }));

    const goPool = GAMEOVER_LINES_BY_LAYER[this.save.currentLayer];

    const snap: NarrativeSnapshot = {
      layer: this.save.currentLayer,
      layerName: LAYER_NAMES[this.save.currentLayer],
      attempts: this.save.attempts,
      discoveredCount: this.save.discoveredFragmentIds.length,
      totalFragments: LORE_FRAGMENTS.length,
      contradictionCount: this.save.contradictedIds.length,
      seenEventsCount: this.save.seenEventIds.length,
      starMood: this.star.mood,
      starSuspicion: this.save.starSuspicion,
      overlay: this.overlay,
      toast: this.toast,
      nearPrompt: this.nearPrompt,
      saveData: { ...this.save },
      archiveEntries,
      gameOverLine: goPool[this.save.totalDeaths % goPool.length],
      biomeSubtitle: this.currentBiomeTheme.subtitle,
      memoryEraseWhisper: this.memoryEraseWhisper,
    };

    this.cachedSnapshot = snap;
    this.dirty = false;
    return snap;
  }
}
