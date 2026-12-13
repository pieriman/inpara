import { useState } from 'react';
import { ArrowLeft, BookOpen, Grid3X3, RotateCcw } from 'lucide-react';
import type { ExerciseConfig, ModuleCompletionResult, ModuleDefinition } from '../../types/module';
import { TheoryModal } from './TheoryModal';

interface LessonWorkspaceProps {
  module: ModuleDefinition;
  config: ExerciseConfig;
  isTeacherMode: boolean;
  onBackToDashboard: () => void;
  onComplete: (result: ModuleCompletionResult) => void;
}

export function LessonWorkspace({
  module,
  config,
  isTeacherMode,
  onBackToDashboard,
  onComplete,
}: LessonWorkspaceProps) {
  const [showTheory, setShowTheory] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const WorkspaceComponent = module.WorkspaceComponent;

  const handleRestart = () => {
    setResetSignal((n) => n + 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
      {/* Top Bar standard della lezione */}
      <div className="bg-[#FFFFFF] border border-[#E0DAD0] px-4 sm:px-5 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E0DAD0] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Torna alla Dashboard</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display text-base font-bold text-[#333333] truncate">
              {config.title}
            </h1>
            <div className="flex items-center gap-2 text-xs text-[#666666] whitespace-nowrap">
              <span>Difficoltà: {config.difficulty}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tech">{config.estimatedMinutes} min</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            aria-pressed={showGrid}
            onClick={() => setShowGrid((g) => !g)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showGrid
                ? 'bg-[#1796D4]/10 border-[#1796D4] text-[#1796D4]'
                : 'bg-[#FFFFFF] border-[#E0DAD0] text-[#333333] hover:bg-[#FAF7F2]'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showGrid ? 'Nascondi Griglia' : 'Mostra Griglia'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTheory(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#333333] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Teoria &amp; Principi</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E0DAD0] bg-[#FFFFFF] hover:bg-[#FAF7F2] text-[#666666] hover:text-[#333333] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ricomincia</span>
          </button>
        </div>
      </div>

      {/* Area operativa del modulo (Tavolo da Disegno + Brief & Critica) */}
      <WorkspaceComponent
        config={config}
        onComplete={onComplete}
        isTeacherMode={isTeacherMode}
        resetSignal={resetSignal}
        showGrid={showGrid}
      />

      {/* Modale Teoria & Principi */}
      {showTheory && (
        <TheoryModal
          title={config.title}
          cards={config.theoryCards}
          DiagramComponent={module.TheoryDiagramComponent}
          onClose={() => setShowTheory(false)}
        />
      )}
    </div>
  );
}
