import React, { useState } from 'react';
import { BookOpen, Eye, Radio, Sparkles, Tv, Clock, DoorOpen, Camera, X, AlertTriangle } from 'lucide-react';
import { EPILOGUE_BEATS, PROLOGUE_BEATS } from '../game/narrative/loreDatabase';
import { LoreCategory, NarrativeSnapshot } from '../game/narrative/types';

const CATEGORY_LABELS: Record<LoreCategory | 'todos', string> = {
  todos: 'Todos',
  recuerdo: 'Recuerdos',
  registro: 'Registros',
  otra_aetheria: 'Otras Aetherias',
  entidad: 'La Entidad',
  contradiccion: 'Contradicciones',
  estrella: 'La Estrella',
};

interface NarrativeOverlaysProps {
  snapshot: NarrativeSnapshot;
  archiveOpen: boolean;
  onAdvanceOverlay: () => void;
  onSkipOverlay: () => void;
  onCloseArchive: () => void;
  onReplayPrologue: () => void;
  onAttemptErase: () => void;
}

export function NarrativeOverlays({
  snapshot,
  archiveOpen,
  onAdvanceOverlay,
  onSkipOverlay,
  onCloseArchive,
  onReplayPrologue,
  onAttemptErase,
}: NarrativeOverlaysProps) {
  const [activeTab, setActiveTab] = useState<LoreCategory | 'todos'>('todos');
  const { overlay, toast } = snapshot;

  const filteredEntries =
    activeTab === 'todos'
      ? snapshot.archiveEntries
      : snapshot.archiveEntries.filter((e) => e.fragment.category === activeTab);

  return (
    <>
      {/* Non-blocking Fragment / NPC Discovery Toast */}
      {toast && overlay.type === 'NONE' && !archiveOpen && (
        <div className="pointer-events-none fixed md:absolute bottom-20 md:bottom-4 left-3 right-3 md:left-4 md:right-auto md:max-w-md z-30 transition-all duration-300">
          <div
            className={`rounded-xl border px-4 py-3 backdrop-blur-md shadow-2xl ${
              toast.isContradiction
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-100'
                : toast.category === 'entidad' || toast.category === 'estrella'
                  ? 'bg-slate-950/90 border-amber-400/45 text-amber-50'
                  : 'bg-slate-950/88 border-purple-400/45 text-slate-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-300">
                {toast.isContradiction ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                )}
                <span>{toast.title}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">{toast.speaker}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">{toast.text}</p>
          </div>
        </div>
      )}

      {/* Prologue / Epilogue Atmospheric Sequence */}
      {(overlay.type === 'PROLOGUE' || overlay.type === 'EPILOGUE') && (() => {
        const beats = overlay.type === 'PROLOGUE' ? PROLOGUE_BEATS : EPILOGUE_BEATS;
        const beat = beats[overlay.beatIndex] || beats[0];
        const isLast = overlay.beatIndex >= beats.length - 1;
        const bgClass =
          beat.theme === 'hallway'
            ? 'bg-gradient-to-b from-amber-950/95 via-stone-950/95 to-black/98'
            : beat.theme === 'door'
              ? 'bg-gradient-to-b from-slate-950/95 via-amber-950/50 to-black/98'
              : beat.theme === 'void'
                ? 'bg-black/96'
                : 'bg-gradient-to-b from-indigo-950/95 via-slate-950/96 to-black/98';

        return (
          <div className={`absolute inset-0 z-40 flex flex-col items-center justify-center p-6 text-center ${bgClass} backdrop-blur-sm`}>
            {/* Subtle starfield reflecting disappearing stars */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: Math.round(32 * beat.starsVisible) }).map((_, i) => (
                <span
                  key={i}
                  className="absolute rounded-full bg-amber-100/80 animate-pulse"
                  style={{
                    width: i % 5 === 0 ? '3px' : '2px',
                    height: i % 5 === 0 ? '3px' : '2px',
                    top: `${((i * 37) % 85) + 5}%`,
                    left: `${((i * 53) % 92) + 4}%`,
                    animationDelay: `${(i % 7) * 0.4}s`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10 max-w-xl w-full bg-slate-950/65 border border-purple-500/25 rounded-2xl p-6 md:p-8 shadow-2xl">
              {beat.heading && (
                <p className="text-[11px] font-mono tracking-[0.25em] text-amber-300/85 mb-4">
                  {beat.heading}
                </p>
              )}

              {beat.theme === 'hallway' && (
                <div className="mx-auto mb-4 h-1.5 w-28 rounded-full bg-amber-200/80 shadow-[0_0_24px_rgba(253,224,71,0.75)] animate-pulse" />
              )}

              <div className="space-y-3 mb-7">
                {beat.lines.map((line, i) => (
                  <p
                    key={i}
                    className={`text-sm md:text-base leading-relaxed ${
                      line.startsWith('«') ? 'italic text-amber-200 font-medium' : 'text-slate-200'
                    }`}
                  >
                    {line}
                  </p>
                ))}
              </div>

              {overlay.type === 'EPILOGUE' && isLast && (
                <p className="text-xs font-mono text-purple-300/85 mb-5">
                  Intento #{overlay.attempt} · Recuerdos conservados: {overlay.discoveredCount}/{overlay.totalCount}
                </p>
              )}

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={onAdvanceOverlay}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold tracking-wide hover:scale-105 active:scale-95 transition-transform"
                >
                  {isLast
                    ? overlay.type === 'PROLOGUE'
                      ? 'ENTRAR AL PASILLO'
                      : 'CERRAR REGISTRO'
                    : 'CONTINUAR'}
                </button>
                <button
                  onClick={onSkipOverlay}
                  className="px-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-300 text-xs font-semibold hover:border-purple-400/50 transition-colors"
                >
                  Saltar
                </button>
              </div>

              <div className="mt-5 flex justify-center gap-1.5">
                {beats.map((b, i) => (
                  <span
                    key={b.id}
                    className={`h-1.5 rounded-full transition-all ${
                      i === overlay.beatIndex ? 'w-6 bg-amber-300' : 'w-1.5 bg-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Special Narrative Event Modal */}
      {overlay.type === 'EVENT' && (() => {
        const { event, lines, photoFiguresRemaining, dynamicMeta } = overlay;
        const isTV = event.type === 'TELEVISOR' || event.type === 'TRANSMISION';
        const isDoor = event.type === 'HABITACION' || event.type === 'PUERTA_TRES_GOLPES';
        const isPhoto = event.type === 'FOTOGRAFIA';
        const isClock = event.type === 'RELOJ_INMOVIL';

        return (
          <div className="absolute inset-0 z-40 bg-black/82 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`relative max-w-lg w-full rounded-2xl border p-6 shadow-2xl overflow-hidden ${
                isTV
                  ? 'bg-slate-950 border-sky-400/40'
                  : isDoor
                    ? 'bg-stone-950 border-amber-400/45'
                    : isPhoto
                      ? 'bg-stone-900 border-stone-500/60'
                      : 'bg-slate-950 border-purple-400/45'
              }`}
            >
              {/* Subtle CRT scanlines for TV / Transmission */}
              {isTV && (
                <div
                  className="pointer-events-none absolute inset-0 opacity-15"
                  style={{
                    backgroundImage: 'repeating-linear-gradient(to bottom, #ffffff 0px, #ffffff 1px, transparent 1px, transparent 4px)',
                  }}
                />
              )}

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-amber-300">
                    {event.type === 'TELEVISOR' && <Tv className="w-4 h-4" />}
                    {event.type === 'TRANSMISION' && <Radio className="w-4 h-4 text-rose-400 animate-pulse" />}
                    {isDoor && <DoorOpen className="w-4 h-4 text-amber-300" />}
                    {isPhoto && <Camera className="w-4 h-4 text-stone-300" />}
                    {isClock && <Clock className="w-4 h-4 text-purple-300" />}
                    {event.type === 'MENSAJE_PARED' && <Eye className="w-4 h-4 text-amber-200" />}
                    <span className="text-xs font-mono tracking-widest uppercase">{event.subtitle}</span>
                  </div>
                  <button
                    onClick={onSkipOverlay}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    aria-label="Cerrar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-xl font-black tracking-wider text-white mb-4">{event.title}</h3>

                {/* Polaroid visual frame that literally loses figures on revisit */}
                {isPhoto && (
                  <div className="mx-auto mb-4 w-52 bg-stone-100 p-2.5 pb-6 rounded shadow-lg rotate-[-1.5deg]">
                    <div className="relative h-24 bg-gradient-to-b from-stone-700 to-stone-900 flex items-end justify-around px-4 pb-2 overflow-hidden">
                      {/* Left unknown figure */}
                      <div
                        className={`flex flex-col items-center transition-opacity duration-500 ${
                          (photoFiguresRemaining ?? 3) >= 2 ? 'opacity-75' : 'opacity-10'
                        }`}
                      >
                        <div className="w-4 h-4 rounded-full bg-stone-300" />
                        <div className="w-6 h-10 rounded-t bg-stone-400 mt-0.5" />
                      </div>
                      {/* Aetheria center figure */}
                      <div className="flex flex-col items-center">
                        <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[9px] border-l-transparent border-r-transparent border-b-purple-300" />
                        <div className="w-4 h-4 rounded-full bg-amber-100 -mt-0.5" />
                        <div className="w-6 h-10 rounded-t bg-purple-400 mt-0.5" />
                      </div>
                      {/* Right unknown figure */}
                      <div
                        className={`flex flex-col items-center transition-opacity duration-500 ${
                          (photoFiguresRemaining ?? 3) >= 3 ? 'opacity-75' : 'opacity-10'
                        }`}
                      >
                        <div className="w-4 h-4 rounded-full bg-stone-300" />
                        <div className="w-6 h-10 rounded-t bg-stone-400 mt-0.5" />
                      </div>
                    </div>
                  </div>
                )}

                {isClock && (
                  <div className="mx-auto mb-4 w-16 h-16 rounded-full border-2 border-purple-300 bg-slate-900 flex items-center justify-center font-mono text-sm font-bold text-amber-200 shadow-[0_0_20px_rgba(192,132,252,0.3)]">
                    03:17
                  </div>
                )}

                <div className="space-y-2.5 mb-5">
                  {lines.map((line, i) => (
                    <p
                      key={i}
                      className={`text-sm leading-relaxed ${
                        line.includes('«') ? 'text-amber-100 italic' : 'text-slate-200'
                      }`}
                    >
                      {line}
                    </p>
                  ))}
                </div>

                {(dynamicMeta || event.footerNote) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-3 mb-4">
                    <span>{event.footerNote}</span>
                    {dynamicMeta && <span className="text-rose-300">{dynamicMeta}</span>}
                  </div>
                )}

                <button
                  onClick={onAdvanceOverlay}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-bold hover:from-purple-500 hover:to-indigo-500 transition-colors"
                >
                  CONTINUAR EXPLORANDO
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Memory Archive Drawer */}
      {archiveOpen && (
        <div className="absolute inset-0 z-40 bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-3 md:p-6">
          <div className="max-w-2xl w-full max-h-full flex flex-col rounded-2xl bg-slate-900 border border-purple-500/35 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-purple-400" />
                <div>
                  <h3 className="text-sm md:text-base font-black tracking-wide text-white">ARCHIVO DE MEMORIA</h3>
                  <p className="text-[11px] font-mono text-slate-400">
                    Capa {snapshot.layer}: {snapshot.layerName} · Intento #{Math.max(1, snapshot.attempts)} · {snapshot.discoveredCount}/{snapshot.totalFragments} fragmentos
                  </p>
                </div>
              </div>
              <button
                onClick={onCloseArchive}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition-colors"
                aria-label="Cerrar archivo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-1.5 px-4 py-2.5 border-b border-slate-800 overflow-x-auto shrink-0">
              {(Object.keys(CATEGORY_LABELS) as (LoreCategory | 'todos')[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveTab(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    activeTab === cat
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* Entries */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
              {filteredEntries.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">
                  <Sparkles className="w-7 h-7 mx-auto mb-2 text-purple-400/50" />
                  <p>Aún no has recuperado registros en esta categoría.</p>
                  <p className="text-xs text-slate-500 mt-1">Explora los biomas y acércate a los cristales brillantes o anomalías.</p>
                </div>
              ) : (
                filteredEntries.map(({ fragment, contradicted }) => (
                  <div
                    key={fragment.id}
                    className={`rounded-xl border p-3.5 ${
                      contradicted
                        ? 'bg-rose-950/35 border-rose-500/40'
                        : 'bg-slate-950/65 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-amber-200">{fragment.title}</span>
                      <span className="text-[10px] font-mono text-purple-300">
                        {CATEGORY_LABELS[fragment.category]} · Capa {fragment.layer}
                      </span>
                    </div>
                    <div className="space-y-1 text-xs text-slate-200 leading-relaxed">
                      {fragment.lines.map((l, idx) => (
                        <p key={idx}>{l}</p>
                      ))}
                    </div>
                    {contradicted && fragment.altLines && (
                      <div className="mt-2 pt-2 border-t border-rose-500/30 space-y-1 text-xs text-rose-200 italic">
                        <p className="not-italic text-[10px] font-mono uppercase text-rose-400">
                          Contradicción registrada:
                        </p>
                        {fragment.altLines.map((l, idx) => (
                          <p key={idx}>{l}</p>
                        ))}
                      </div>
                    )}
                    {fragment.timestamp && (
                      <p className="mt-2 text-[10px] font-mono text-slate-500">{fragment.timestamp}</p>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Footer actions */}
            <div className="px-4 py-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0 bg-slate-950/70">
              <div className="text-[10px] font-mono text-slate-400">
                Estrella: <span className="text-amber-300">{snapshot.starMood}</span> · Contradicciones: {snapshot.contradictionCount}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onCloseArchive();
                    onReplayPrologue();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold text-purple-200 hover:bg-slate-700 transition-colors"
                >
                  Rever prólogo
                </button>
                <button
                  onClick={onAttemptErase}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-rose-900/60 text-xs font-semibold text-rose-300 hover:bg-rose-950/50 transition-colors"
                >
                  Olvidar
                </button>
              </div>
            </div>
            {snapshot.memoryEraseWhisper && (
              <p className="px-4 py-2 text-center text-[11px] font-mono italic text-rose-300 bg-rose-950/40 border-t border-rose-900/40">
                {snapshot.memoryEraseWhisper}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
