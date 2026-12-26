export type MysteryLayer = 1 | 2 | 3 | 4 | 5;

export type LoreCategory =
  | 'recuerdo'
  | 'registro'
  | 'otra_aetheria'
  | 'entidad'
  | 'contradiccion'
  | 'estrella';

export type NarrativeSpeaker =
  | 'Aetheria'
  | 'Estrella'
  | 'Voz'
  | 'Transmisión'
  | 'Nota'
  | 'Otra Aetheria'
  | 'Desconocido';

export type SpecialEventType =
  | 'TELEVISOR'
  | 'HABITACION'
  | 'MENSAJE_PARED'
  | 'FOTOGRAFIA'
  | 'TRANSMISION'
  | 'PUERTA_TRES_GOLPES'
  | 'RELOJ_INMOVIL';

export type NarrativeNodeKind = 'FRAGMENT' | 'EVENT' | 'WHISPER_WALL';

export interface NarrativeNode {
  id: string;
  kind: NarrativeNodeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  world: number;
  eventType?: SpecialEventType;
  fragmentId?: string;
  whisperText?: string;
  activated: boolean;
  revisitable?: boolean;
  autoTriggered?: boolean;
  viewCount: number;
  pulseOffset: number;
}

export interface LoreFragment {
  id: string;
  title: string;
  category: LoreCategory;
  layer: MysteryLayer;
  speaker: NarrativeSpeaker;
  lines: string[];
  altLines?: string[];
  contradictionNote?: string;
  contradictsId?: string;
  starSuspicionDelta?: number;
  timestamp?: string;
}

export interface SpecialEventDef {
  type: SpecialEventType;
  id: string;
  title: string;
  subtitle: string;
  minLayer: MysteryLayer;
  speaker: NarrativeSpeaker;
  lines: string[];
  altLinesByView?: string[][];
  footerNote?: string;
  starSuspicionDelta?: number;
  anomalyBurst: number;
}

export interface PrologueBeat {
  id: string;
  heading?: string;
  lines: string[];
  starsVisible: number; // 0..1
  theme: 'cosmos' | 'void' | 'door' | 'hallway' | 'awakening';
  playKnock?: boolean;
  playStatic?: boolean;
}

export interface BiomeMemoryTheme {
  id: string;
  subtitle: string;
  liminalTint: string;
  hasFluorescentHints: boolean;
  ambientWhisperPool: string[];
}

export interface CompanionStarState {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  flicker: number; // 0..1
  mood: 'protectora' | 'observadora' | 'distante' | 'fallando';
  eyeOpen: number; // 0..1 rare uncanny reveal
  pauseTimer: number;
  haloAlpha: number;
  angle: number;
  stardust: { x: number; y: number; life: number; maxLife: number; color: string }[];
  whisper: string | null;
  whisperTimer: number;
}

export interface AnomalyState {
  intensity: number; // 0..1 ambient baseline
  glitchTimer: number; // frames remaining for burst
  scanlineAlpha: number;
  chromaticOffset: number;
  watcherAlpha: number; // barely perceptible sky silhouette
  skyStarFactor: number; // 1 = full sky, 0 = empty sky
  flickerDarkness: number; // brief fluorescent dip
  silenceTimer: number; // unexpected silence frames
  freezeAnimals: boolean; // uncanny stillness moment
}

export interface FloatingWhisper {
  text: string;
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
  color: string;
  screenSpace?: boolean;
}

export interface ToastNotice {
  id: string;
  title: string;
  speaker: NarrativeSpeaker;
  text: string;
  category?: LoreCategory;
  isContradiction?: boolean;
  timer: number;
  maxTimer: number;
}

export type OverlayMode =
  | { type: 'NONE' }
  | { type: 'PROLOGUE'; beatIndex: number; isReplay: boolean; attempt: number }
  | {
      type: 'EVENT';
      event: SpecialEventDef;
      lines: string[];
      viewCount: number;
      photoFiguresRemaining?: number;
      dynamicMeta?: string;
    }
  | {
      type: 'EPILOGUE';
      beatIndex: number;
      attempt: number;
      discoveredCount: number;
      totalCount: number;
    };

export interface NarrativeSaveData {
  attempts: number;
  furthestWorld: number;
  discoveredFragmentIds: string[];
  contradictedIds: string[];
  seenEventIds: string[];
  photoViews: number;
  npcInteractions: number;
  bossDefeats: number;
  totalDeaths: number;
  currentLayer: MysteryLayer;
  prologueSeen: boolean;
  endingSeen: boolean;
  starSuspicion: number; // 0..100
  lastBiomeSeen: string;
  lastPlayedAt: string;
  memoryEraseAttempts: number;
}

export interface NarrativeSnapshot {
  layer: MysteryLayer;
  layerName: string;
  attempts: number;
  discoveredCount: number;
  totalFragments: number;
  contradictionCount: number;
  seenEventsCount: number;
  starMood: CompanionStarState['mood'];
  starSuspicion: number;
  overlay: OverlayMode;
  toast: ToastNotice | null;
  nearPrompt: { label: string; kind: NarrativeNodeKind | 'NPC' } | null;
  saveData: NarrativeSaveData;
  archiveEntries: {
    fragment: LoreFragment;
    contradicted: boolean;
  }[];
  gameOverLine: string;
  biomeSubtitle: string;
  memoryEraseWhisper: string | null;
}
