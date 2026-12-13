import { ArrowRight, CheckCircle2, Lock, Unlock } from 'lucide-react';
import type {
  ExerciseConfig,
  MacroAreaMeta,
  ModuleCompletionResult,
  ModuleDefinition,
  RoadmapPlaceholder,
} from '../../types/module';
import type { DashboardStats } from '../storage';
import { isModuleUnlocked } from '../storage';

interface DashboardProps {
  macroAreas: MacroAreaMeta[];
  modules: ModuleDefinition[];
  placeholders: RoadmapPlaceholder[];
  resolvedConfigs: Record<string, ExerciseConfig>;
  completions: Record<string, ModuleCompletionResult>;
  unlockAllLevels: boolean;
  isTeacherMode: boolean;
  stats: DashboardStats;
  onSelectModule: (moduleId: string) => void;
}

export function Dashboard({
  macroAreas,
  modules,
  placeholders,
  resolvedConfigs,
  completions,
  unlockAllLevels,
  isTeacherMode,
  stats,
  onSelectModule,
}: DashboardProps) {
  const progressPercent =
    stats.totalModules > 0 ? Math.round((stats.completedCount / stats.totalModules) * 100) : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* HERO EDITORIALE & PROGRESSIONE */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#E0DAD0] pb-10">
        <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-mono-tech uppercase tracking-[0.16em] text-[#666666]">
              Il Percorso · Laboratorio di Progettazione Grafica
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#333333] leading-[1.06] max-w-2xl">
              Educare l’occhio alla misura, al peso e alla struttura visiva.
            </h1>
            <p className="text-base text-[#666666] max-w-2xl leading-relaxed">
              Esercizi pratici a difficoltà progressiva per allenare la sensibilità compositiva prima
              di aprire i software di impaginazione. Ogni tavola verifica le tue scelte in tempo reale.
            </p>
          </div>

          {/* Riepilogo progresso studente */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-[#FFFFFF] border border-[#E0DAD0] p-4">
              <div className="text-xs text-[#666666]">Livelli attivi</div>
              <div className="font-mono-tech text-2xl font-bold text-[#333333] mt-1">
                {stats.totalModules}
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#E0DAD0] p-4">
              <div className="text-xs text-[#666666]">Completati</div>
              <div className="font-mono-tech text-2xl font-bold text-[#333333] mt-1">
                {stats.completedCount}/{stats.totalModules}
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#E0DAD0] p-4">
              <div className="text-xs text-[#666666]">Punteggio medio</div>
              <div className="font-mono-tech text-2xl font-bold text-[#333333] mt-1">
                {stats.completedCount > 0 ? `${stats.averageScore}/100` : '—'}
              </div>
            </div>
            <div className="bg-[#FFFFFF] border border-[#E0DAD0] p-4">
              <div className="text-xs text-[#666666]">Avanzamento</div>
              <div className="font-mono-tech text-2xl font-bold text-[#079964] mt-1">
                {progressPercent}%
              </div>
            </div>
          </div>
        </div>

        {/* Composizione geometrica svizzera in sovrastampa (mix-blend-mode: multiply) */}
        <div
          aria-hidden="true"
          className="lg:col-span-4 bg-[#F3EFE6] border border-[#E0DAD0] p-6 flex flex-col justify-between min-h-[240px]"
        >
          <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#666666]">
            <span>TAVOLA DI RIFERIMENTO</span>
            <span>SOVRASTAMPA 4C</span>
          </div>

          <svg viewBox="0 0 260 170" className="w-full h-auto my-2">
            {/* Griglia costruttiva */}
            <line x1="20" y1="0" x2="20" y2="170" stroke="#E0DAD0" strokeWidth="1" />
            <line x1="130" y1="0" x2="130" y2="170" stroke="#E0DAD0" strokeDasharray="3 3" strokeWidth="1" />
            <line x1="240" y1="0" x2="240" y2="170" stroke="#E0DAD0" strokeWidth="1" />
            <line x1="0" y1="85" x2="260" y2="85" stroke="#E0DAD0" strokeDasharray="3 3" strokeWidth="1" />

            {/* Elementi in sovrastampa tipografica multiply */}
            <g className="blend-overprint">
              <circle cx="96" cy="78" r="46" fill="#F2B23E" />
              <rect x="112" y="42" width="76" height="76" fill="#1796D4" />
              <polygon points="155,34 218,136 92,136" fill="#E32B40" fillOpacity="0.88" />
              <circle cx="130" cy="78" r="18" fill="#079964" />
            </g>

            {/* Mirino centro ottico */}
            <line x1="122" y1="78" x2="138" y2="78" stroke="#333333" strokeWidth="1.2" />
            <line x1="130" y1="70" x2="130" y2="86" stroke="#333333" strokeWidth="1.2" />
          </svg>

          <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#666666]">
            <span>#F2B23E · #1796D4</span>
            <span>#079964 · #E32B40</span>
          </div>
        </div>
      </section>

      {/* LE 3 MACRO-AREE */}
      <section aria-label="Macro-aree del percorso" className="space-y-10">
        {macroAreas.map((area) => {
          const areaModules = modules
            .filter((m) => m.macroArea === area.id)
            .sort((a, b) => a.order - b.order);
          const areaPlaceholders = placeholders
            .filter((p) => p.macroArea === area.id)
            .sort((a, b) => a.order - b.order);

          const isComingSoon = area.status === 'coming_soon';

          return (
            <div
              key={area.id}
              className={`border border-[#E0DAD0] ${
                isComingSoon ? 'bg-[#F3EFE6]/60 opacity-80' : 'bg-[#FFFFFF]'
              } p-6 sm:p-8`}
            >
              {/* Intestazione Macro-Area */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E0DAD0]">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-block w-3 h-3 shrink-0"
                      style={{ backgroundColor: area.accentColor }}
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-2xl font-bold text-[#333333] tracking-tight">
                      {area.title}
                    </h2>
                  </div>
                  <p className="text-sm text-[#666666] max-w-2xl">{area.description}</p>
                </div>

                <div className="text-xs font-mono-tech shrink-0">
                  {isComingSoon ? (
                    <span className="text-[#666666]">Stato: Prossimamente</span>
                  ) : (
                    <span className="text-[#079964] font-semibold">
                      Stato: Area attiva · {areaModules.length} modulo disponibile
                    </span>
                  )}
                </div>
              </div>

              {/* Contenuto Macro-Area */}
              {isComingSoon ? (
                <div className="pt-5 flex flex-wrap items-center justify-between gap-4 text-sm text-[#666666]">
                  <span>
                    I moduli interattivi di quest’area sono in fase di preparazione per i prossimi
                    laboratori.
                  </span>
                  <span className="font-mono-tech text-xs">Prossimamente</span>
                </div>
              ) : (
                <div className="pt-6 space-y-6">
                  {/* Moduli registrati e giocabili */}
                  <div className="grid grid-cols-1 gap-4">
                    {areaModules.map((mod) => {
                      const cfg = resolvedConfigs[mod.id] ?? mod.defaultConfig;
                      const completion = completions[mod.id];
                      const unlocked = isModuleUnlocked(
                        mod,
                        areaModules,
                        completions,
                        unlockAllLevels
                      );

                      return (
                        <article
                          key={mod.id}
                          className="border border-[#333333]/25 bg-[#FAF7F2] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                        >
                          <div className="space-y-2 max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#666666]">
                              <span className="font-mono-tech font-semibold text-[#333333]">
                                Modulo {String(mod.order).padStart(2, '0')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>Difficoltà: {cfg.difficulty}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tech">{cfg.estimatedMinutes} min</span>
                              {completion && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={`inline-flex items-center gap-1 font-medium ${
                                      completion.passed ? 'text-[#079964]' : 'text-[#E32B40]'
                                    }`}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    {completion.passed ? 'Superato' : 'Completato'}:{' '}
                                    <span className="font-mono-tech">{completion.score}/100</span>
                                  </span>
                                </>
                              )}
                            </div>

                            <h3 className="font-display text-xl font-bold text-[#333333]">
                              {cfg.title}
                            </h3>
                            <p className="text-sm text-[#666666] leading-relaxed">{cfg.subtitle}</p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            {unlocked ? (
                              <button
                                type="button"
                                onClick={() => onSelectModule(mod.id)}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#333333] hover:bg-[#1a1a1a] text-[#FAF7F2] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <span>{completion ? 'Ripeti Esercizio' : 'Apri Esercizio'}</span>
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E0DAD0] bg-[#F3EFE6] text-xs text-[#666666]">
                                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Completa il livello precedente (&ge; {cfg.passingScore})</span>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Roadmap livelli futuri in sviluppo */}
                  {areaPlaceholders.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#666666]">
                        <span className="font-medium text-[#333333]">
                          Roadmap della macro-area
                        </span>
                        {(unlockAllLevels || isTeacherMode) && (
                          <span className="inline-flex items-center gap-1 text-[#079964] font-mono-tech">
                            <Unlock className="w-3 h-3" aria-hidden="true" />
                            Sblocco livelli docente attivo
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {areaPlaceholders.map((item) => (
                          <div
                            key={item.id}
                            className="border border-dashed border-[#E0DAD0] bg-[#FAF7F2]/60 p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#666666]">
                                <span>Livello {item.order}</span>
                                <span>In sviluppo</span>
                              </div>
                              <h4 className="font-display text-sm font-semibold text-[#333333]">
                                {item.title}
                              </h4>
                              <p className="text-xs text-[#666666] leading-relaxed">
                                {item.subtitle}
                              </p>
                            </div>
                            <div className="text-[11px] text-[#666666]">
                              Difficoltà prevista: {item.difficulty}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </main>
  );
}
