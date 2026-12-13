import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  AlertTriangle,
  Crosshair,
  Move,
  Star,
} from 'lucide-react';
import type { ModuleWorkspaceProps } from '../../../types/module';
import {
  clampPercent,
  computeLevelSummaryScore,
  evaluateOpticalPlacement,
  STEP_VISUAL_PRESETS,
  type OpticalEvaluationResult,
  type PointPercent,
} from './logic';

function getInitialPositions(steps: ModuleWorkspaceProps['config']['steps']): Record<string, PointPercent> {
  const map: Record<string, PointPercent> = {};
  for (const step of steps) {
    const preset = STEP_VISUAL_PRESETS[step.id];
    map[step.id] = preset ? { ...preset.initialPos } : { x: 38, y: 60 };
  }
  return map;
}

export function OpticalCenterWorkspace({
  config,
  onComplete,
  isTeacherMode,
  resetSignal,
  showGrid,
}: ModuleWorkspaceProps) {
  const steps = config.steps;
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [positions, setPositions] = useState<Record<string, PointPercent>>(() =>
    getInitialPositions(steps)
  );
  const [evaluations, setEvaluations] = useState<Record<string, OpticalEvaluationResult>>({});
  const [isDragging, setIsDragging] = useState(false);
  const [levelCompletedBanner, setLevelCompletedBanner] = useState(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  useEffect(() => {
    setActiveStepIndex(0);
    setPositions(getInitialPositions(config.steps));
    setEvaluations({});
    setLevelCompletedBanner(false);
  }, [resetSignal, config.id]);

  const currentStep = steps[activeStepIndex] ?? steps[0];
  const preset = STEP_VISUAL_PRESETS[currentStep.id] ?? STEP_VISUAL_PRESETS['step-1-circle'];
  const currentPos = positions[currentStep.id] ?? preset.initialPos;
  const currentEval = evaluations[currentStep.id];

  const summary = computeLevelSummaryScore(evaluations, steps, config.passingScore);

  const updateStepPosition = (nextPos: PointPercent) => {
    const clamped = {
      x: clampPercent(nextPos.x),
      y: clampPercent(nextPos.y),
    };
    setPositions((prev) => ({
      ...prev,
      [currentStep.id]: clamped,
    }));
    // Se lo studente sposta l'elemento dopo aver verificato, azzeriamo il vecchio feedback di quello step
    setEvaluations((prev) => {
      if (!prev[currentStep.id]) return prev;
      const copy = { ...prev };
      delete copy[currentStep.id];
      return copy;
    });
    setLevelCompletedBanner(false);
  };

  const clientPointToPercent = (clientX: number, clientY: number): PointPercent | null => {
    const el = canvasRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pointerPercent = clientPointToPercent(e.clientX, e.clientY);
    if (pointerPercent) {
      dragOffsetRef.current = {
        dx: pointerPercent.x - currentPos.x,
        dy: pointerPercent.y - currentPos.y,
      };
    } else {
      dragOffsetRef.current = { dx: 0, dy: 0 };
    }
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const pointerPercent = clientPointToPercent(e.clientX, e.clientY);
    if (!pointerPercent) return;
    updateStepPosition({
      x: pointerPercent.x - dragOffsetRef.current.dx,
      y: pointerPercent.y - dragOffsetRef.current.dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleElementKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const stepDelta = e.shiftKey ? 0.5 : 1.5;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateStepPosition({ x: currentPos.x, y: currentPos.y - stepDelta });
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateStepPosition({ x: currentPos.x, y: currentPos.y + stepDelta });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      updateStepPosition({ x: currentPos.x - stepDelta, y: currentPos.y });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      updateStepPosition({ x: currentPos.x + stepDelta, y: currentPos.y });
    }
  };

  const handleVerify = () => {
    const result = evaluateOpticalPlacement(currentPos, currentStep, config.passingScore);
    const nextEvaluations = {
      ...evaluations,
      [currentStep.id]: result,
    };
    setEvaluations(nextEvaluations);

    const nextSummary = computeLevelSummaryScore(nextEvaluations, steps, config.passingScore);
    if (nextSummary.completedSteps === steps.length) {
      setLevelCompletedBanner(true);
      onComplete({
        moduleId: config.id,
        score: nextSummary.averageScore,
        passed: nextSummary.passed,
        completedAt: new Date().toISOString(),
        details: `${nextSummary.completedSteps}/${steps.length} prove completate`,
      });
    }
  };

  const handleSelectStep = (idx: number) => {
    setActiveStepIndex(idx);
    setIsDragging(false);
  };

  const deltaYFromGeo = Math.round((currentPos.y - 50) * 10) / 10;
  const deltaXFromGeo = Math.round((currentPos.x - 50) * 10) / 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* AREA CENTRALE: Tavolo da Disegno */}
      <section
        aria-label="Tavolo da Disegno interattivo"
        className="lg:col-span-7 xl:col-span-8 bg-[#F3EFE6] border border-[#E0DAD0] p-4 sm:p-6"
      >
        {/* Barra selezione sotto-step e formato */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E0DAD0]">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Prove del livello">
            {steps.map((step, index) => {
              const evalItem = evaluations[step.id];
              const isActive = index === activeStepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectStep(index)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'bg-[#333333] text-[#FAF7F2] border-[#333333]'
                      : 'bg-[#FFFFFF] text-[#333333] border-[#E0DAD0] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span>{index + 1}. {step.label}</span>
                  {evalItem && (
                    <span
                      className={`ml-2 font-mono-tech ${
                        isActive
                          ? 'text-[#F2B23E]'
                          : evalItem.passed
                            ? 'text-[#079964]'
                            : 'text-[#E32B40]'
                      }`}
                    >
                      {evalItem.score}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="text-xs font-mono-tech text-[#666666] whitespace-nowrap shrink-0">
            {preset.aspectLabel}
          </div>
        </div>

        {/* Foglio / Supporto fisico centrato sul tavolo da disegno */}
        <div className="flex flex-col items-center justify-center py-2">
          <div
            ref={canvasRef}
            data-testid="optical-canvas"
            data-step={currentStep.id}
            data-x={currentPos.x}
            data-y={currentPos.y}
            data-evaluated={String(Boolean(currentEval))}
            className={`relative w-full ${
              preset.aspectRatioClass === 'aspect-[4/3]' ? 'max-w-[540px]' : 'max-w-[400px]'
            } ${preset.aspectRatioClass} bg-[#FAF7F2] border border-[#333333]/25 shadow-[0_8px_30px_rgba(51,51,51,0.08)] select-none overflow-hidden touch-none`}
          >
            {/* Segni di registro tipografico agli angoli */}
            <span aria-hidden="true" className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[#333333]/35 pointer-events-none" />
            <span aria-hidden="true" className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#333333]/35 pointer-events-none" />
            <span aria-hidden="true" className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-[#333333]/35 pointer-events-none" />
            <span aria-hidden="true" className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[#333333]/35 pointer-events-none" />

            {/* Griglia Tecnica di Riferimento (attivabile dal toggle nel Workspace) */}
            {showGrid && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {/* Suddivisione decimi */}
                {[10, 20, 30, 40, 60, 70, 80, 90].map((v) => (
                  <g key={v}>
                    <line x1={v} y1={0} x2={v} y2={100} stroke="#1796D4" strokeOpacity="0.14" strokeWidth="0.25" />
                    <line x1={0} y1={v} x2={100} y2={v} stroke="#1796D4" strokeOpacity="0.14" strokeWidth="0.25" />
                  </g>
                ))}
                {/* Terzi aurei / regola dei terzi */}
                <line x1="33.33" y1="0" x2="33.33" y2="100" stroke="#F2B23E" strokeOpacity="0.35" strokeWidth="0.3" />
                <line x1="66.66" y1="0" x2="66.66" y2="100" stroke="#F2B23E" strokeOpacity="0.35" strokeWidth="0.3" />
                <line x1="0" y1="33.33" x2="100" y2="33.33" stroke="#F2B23E" strokeOpacity="0.35" strokeWidth="0.3" />
                <line x1="0" y1="66.66" x2="100" y2="66.66" stroke="#F2B23E" strokeOpacity="0.35" strokeWidth="0.3" />
                {/* Assi mediani geometrici */}
                <line x1="50" y1="0" x2="50" y2="100" stroke="#333333" strokeOpacity="0.25" strokeDasharray="1.5 1.5" strokeWidth="0.3" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="#333333" strokeOpacity="0.25" strokeDasharray="1.5 1.5" strokeWidth="0.3" />
              </svg>
            )}

            {/* Elemento compositivo interattivo trascinabile */}
            <div
              role="slider"
              tabIndex={0}
              aria-label={`Posiziona ${currentStep.label} sul foglio. Usa trascinamento o frecce tastiera.`}
              aria-valuetext={`X ${currentPos.x.toFixed(1)}%, Y ${currentPos.y.toFixed(1)}%`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onKeyDown={handleElementKeyDown}
              style={{
                left: `${currentPos.x}%`,
                top: `${currentPos.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`absolute cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1796D4] focus-visible:ring-offset-4 transition-shadow ${
                isDragging ? 'scale-[1.015]' : ''
              }`}
            >
              {preset.shapeType === 'circle' && (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#E32B40] blend-overprint shadow-sm flex items-center justify-center">
                  <span className="sr-only">Cerchio rosso corallo</span>
                </div>
              )}

              {preset.shapeType === 'triangle' && (
                <svg
                  viewBox="0 0 120 104"
                  className="w-28 h-24 sm:w-32 sm:h-28 overflow-visible"
                  aria-hidden="true"
                >
                  <polygon
                    points="60,4 116,100 4,100"
                    fill="#1796D4"
                    className="blend-overprint"
                  />
                </svg>
              )}

              {preset.shapeType === 'typography' && (
                <div className="w-52 sm:w-60 px-4 py-3 text-center select-none pointer-events-none border border-transparent">
                  <div className="text-[10px] font-mono-tech uppercase tracking-[0.22em] text-[#666666] mb-1">
                    Edizione 2026
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-bold leading-[0.95] tracking-tight text-[#333333]">
                    FORMA &amp; VUOTO
                  </div>
                  <div className="mt-2 h-0.5 w-10 mx-auto bg-[#E32B40]" />
                  <div className="mt-2 text-xs text-[#666666] font-medium">
                    Rassegna di grafica contemporanea
                  </div>
                </div>
              )}
            </div>

            {/* Overlay di Confronto Visivo post-verifica */}
            {currentEval && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                {/* Vettore di errore tra scelta studente e centro ottico ideale */}
                <line
                  x1={currentEval.studentPos.x}
                  y1={currentEval.studentPos.y}
                  x2={currentEval.idealOpticalCenter.x}
                  y2={currentEval.idealOpticalCenter.y}
                  stroke="#333333"
                  strokeWidth="0.45"
                  strokeDasharray="1.2 1.2"
                />

                {/* Mirino Centro Matematico (50, 50) tratteggiato */}
                <g opacity="0.85">
                  <line x1="44" y1="50" x2="56" y2="50" stroke="#666666" strokeWidth="0.45" strokeDasharray="1.2 1" />
                  <line x1="50" y1="44" x2="50" y2="56" stroke="#666666" strokeWidth="0.45" strokeDasharray="1.2 1" />
                  <circle cx="50" cy="50" r="1.4" fill="none" stroke="#666666" strokeWidth="0.45" />
                </g>

                {/* Mirino Centro Ottico Ideale (Verde Smeraldo #079964) */}
                <g>
                  <line
                    x1={currentEval.idealOpticalCenter.x - 6}
                    y1={currentEval.idealOpticalCenter.y}
                    x2={currentEval.idealOpticalCenter.x + 6}
                    y2={currentEval.idealOpticalCenter.y}
                    stroke="#079964"
                    strokeWidth="0.6"
                  />
                  <line
                    x1={currentEval.idealOpticalCenter.x}
                    y1={currentEval.idealOpticalCenter.y - 6}
                    x2={currentEval.idealOpticalCenter.x}
                    y2={currentEval.idealOpticalCenter.y + 6}
                    stroke="#079964"
                    strokeWidth="0.6"
                  />
                  <circle
                    cx={currentEval.idealOpticalCenter.x}
                    cy={currentEval.idealOpticalCenter.y}
                    r="2.2"
                    fill="#079964"
                    fillOpacity="0.2"
                    stroke="#079964"
                    strokeWidth="0.55"
                  />
                </g>

                {/* Posizione scelta dallo studente */}
                <circle
                  cx={currentEval.studentPos.x}
                  cy={currentEval.studentPos.y}
                  r="1.7"
                  fill="#1796D4"
                  stroke="#FFFFFF"
                  strokeWidth="0.5"
                />
              </svg>
            )}

            {/* Etichette leggibili overlay post-verifica */}
            {currentEval && (
              <div
                aria-label="Legenda mirini sul foglio"
                className="absolute bottom-2.5 left-2.5 right-2.5 bg-[#FFFFFF]/95 border border-[#E0DAD0] px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech pointer-events-none"
              >
                <span className="inline-flex items-center gap-1.5 text-[#666666]">
                  <span className="w-2.5 h-0.5 border-t border-dashed border-[#666666] inline-block" />
                  Matematico (50%)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#079964] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#079964] inline-block" />
                  Ottico ideale ({currentEval.idealOpticalCenter.y}%)
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#1796D4] font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#1796D4] inline-block" />
                  Tua scelta ({currentEval.studentPos.y}%)
                </span>
              </div>
            )}
          </div>

          {/* Suggerimento interazione sotto il foglio */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-[#666666]">
            <span className="inline-flex items-center gap-1.5">
              <Move className="w-3.5 h-3.5" aria-hidden="true" />
              Trascina l’elemento sul foglio oppure usa le frecce da tastiera
            </span>
            {isTeacherMode && (
              <span className="font-mono-tech text-[#079964]">
                Target Docente: X {currentStep.targetXPercent}% · Y {currentStep.targetYPercent}% (±{currentStep.tolerancePercent}%)
              </span>
            )}
          </div>
        </div>
      </section>

      {/* PANNELLO DESTRO: Brief & Critica */}
      <aside
        aria-label="Brief e Critica di composizione"
        className="lg:col-span-5 xl:col-span-4 space-y-4"
      >
        {/* Sezione: Il Brief */}
        <div className="bg-[#FFFFFF] border border-[#E0DAD0] p-4">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <h2 className="font-display text-sm font-semibold tracking-tight text-[#333333]">
              Il Brief · Prova {activeStepIndex + 1} di {steps.length}
            </h2>
            <span className="text-xs font-mono-tech text-[#666666]">
              Soglia {config.passingScore}/100
            </span>
          </div>
          <p className="text-sm text-[#333333] leading-relaxed">{currentStep.brief}</p>
          {currentStep.hint && (
            <p className="mt-2 pt-2 border-t border-[#E0DAD0] text-xs text-[#666666] leading-relaxed">
              Nota tecnica: {currentStep.hint}
            </p>
          )}
        </div>

        {/* Sezione: Controlli / Info in tempo reale */}
        <div className="bg-[#FFFFFF] border border-[#E0DAD0] p-4">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-display text-sm font-semibold text-[#333333]">
              Controlli &amp; Coordinate
            </h2>
            <Crosshair className="w-4 h-4 text-[#666666]" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="bg-[#FAF7F2] border border-[#E0DAD0] p-2.5">
              <div className="text-[11px] text-[#666666]">Asse X</div>
              <div className="font-mono-tech text-sm font-semibold text-[#333333]">
                {currentPos.x.toFixed(1)}%
              </div>
              <div className="font-mono-tech text-[11px] text-[#666666]">
                {deltaXFromGeo > 0 ? `+${deltaXFromGeo}` : deltaXFromGeo}% mat.
              </div>
            </div>
            <div className="bg-[#FAF7F2] border border-[#E0DAD0] p-2.5">
              <div className="text-[11px] text-[#666666]">Asse Y</div>
              <div className="font-mono-tech text-sm font-semibold text-[#333333]">
                {currentPos.y.toFixed(1)}%
              </div>
              <div className="font-mono-tech text-[11px] text-[#666666]">
                {deltaYFromGeo > 0 ? `+${deltaYFromGeo}` : deltaYFromGeo}% mat.
              </div>
            </div>
            <div className="bg-[#FAF7F2] border border-[#E0DAD0] p-2.5">
              <div className="text-[11px] text-[#666666]">Progresso</div>
              <div className="font-mono-tech text-sm font-semibold text-[#333333]">
                {summary.completedSteps}/{steps.length}
              </div>
              <div className="font-mono-tech text-[11px] text-[#666666]">
                Media {summary.averageScore}
              </div>
            </div>
          </div>

          {/* Regolazione di precisione per tastiera/touch */}
          <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#E0DAD0]">
            <span className="text-xs text-[#666666]">Micro-spostamento (0.5%)</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Sposta a sinistra di 0.5%"
                onClick={() => updateStepPosition({ x: currentPos.x - 0.5, y: currentPos.y })}
                className="p-2 border border-[#E0DAD0] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Sposta in alto di 0.5%"
                onClick={() => updateStepPosition({ x: currentPos.x, y: currentPos.y - 0.5 })}
                className="p-2 border border-[#E0DAD0] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Sposta in basso di 0.5%"
                onClick={() => updateStepPosition({ x: currentPos.x, y: currentPos.y + 0.5 })}
                className="p-2 border border-[#E0DAD0] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] transition-colors"
              >
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Sposta a destra di 0.5%"
                onClick={() => updateStepPosition({ x: currentPos.x + 0.5, y: currentPos.y })}
                className="p-2 border border-[#E0DAD0] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] transition-colors"
              >
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleVerify}
            className="w-full py-2.5 px-4 bg-[#333333] hover:bg-[#1a1a1a] text-[#FAF7F2] text-sm font-medium transition-colors cursor-pointer"
          >
            Verifica Composizione
          </button>
        </div>

        {/* Sezione: Feedback del Critico (appare dopo la verifica) */}
        {currentEval && (
          <div
            data-testid="critic-feedback"
            className="bg-[#FFFFFF] border border-[#333333] p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E0DAD0]">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium mb-1">
                  {currentEval.passed ? (
                    <span className="inline-flex items-center gap-1 text-[#079964]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      Prova superata
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#E32B40]">
                      <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                      Da ricalibrare
                    </span>
                  )}
                  <span aria-hidden="true" className="text-[#666666]">·</span>
                  <span className="inline-flex items-center gap-0.5 text-[#F2B23E]" aria-label={`${currentEval.stars} stelle su 3`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${n <= currentEval.stars ? 'fill-[#F2B23E] text-[#F2B23E]' : 'text-[#E0DAD0]'}`}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#333333]">
                  {currentEval.headline}
                </h3>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono-tech text-2xl font-bold text-[#333333] leading-none">
                  {currentEval.score}
                </div>
                <div className="font-mono-tech text-[11px] text-[#666666]">/ 100</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono-tech bg-[#FAF7F2] border border-[#E0DAD0] p-2.5">
              <div>
                <span className="text-[#666666]">Scarto X:</span>{' '}
                <span className="font-semibold text-[#333333]">
                  {currentEval.dxFromOptical > 0 ? '+' : ''}
                  {currentEval.dxFromOptical.toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="text-[#666666]">Scarto Y:</span>{' '}
                <span className="font-semibold text-[#333333]">
                  {currentEval.dyFromOptical > 0 ? '+' : ''}
                  {currentEval.dyFromOptical.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-sm leading-relaxed">
              <div>
                <div className="text-xs font-semibold text-[#079964] mb-0.5">
                  Cosa funziona
                </div>
                <p className="text-[#333333] text-[13px]">{currentEval.whatWorks}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#E32B40] mb-0.5">
                  Cosa migliorare
                </div>
                <p className="text-[#333333] text-[13px]">{currentEval.whatToImprove}</p>
              </div>
            </div>

            {activeStepIndex < steps.length - 1 && (
              <button
                type="button"
                onClick={() => handleSelectStep(activeStepIndex + 1)}
                className="w-full py-2 px-4 border border-[#333333] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] text-xs font-semibold transition-colors"
              >
                Passa alla Prova {activeStepIndex + 2}: {steps[activeStepIndex + 1].label}
              </button>
            )}

            {levelCompletedBanner && (
              <div className="p-3 bg-[#079964]/10 border border-[#079964]/40 text-xs text-[#333333]">
                <strong className="font-semibold text-[#079964]">
                  Livello registrato ({summary.averageScore}/100):
                </strong>{' '}
                {summary.passed
                  ? 'Tutte le prove del modulo sono state completate e salvate nella tua scheda risultati.'
                  : `Hai completato tutte le prove ma la media è inferiore alla soglia (${config.passingScore}). Puoi affinare i posizionamenti per migliorare il punteggio.`}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
