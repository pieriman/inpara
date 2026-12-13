import { FileDown, Lock, Unlock } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onGoHome: () => void;
  onOpenExportModal: () => void;
  onOpenTeacherModal: () => void;
  isTeacherMode: boolean;
  completedCount: number;
  totalModules: number;
}

export function Header({
  onGoHome,
  onOpenExportModal,
  onOpenTeacherModal,
  isTeacherMode,
  completedCount,
  totalModules,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E0DAD0]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Brand mark */}
        <button
          type="button"
          onClick={onGoHome}
          className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1796D4] cursor-pointer shrink-0"
          aria-label="iNpara — Home Dashboard"
        >
          <BrandLogo />
        </button>

        {/* Zone 2: Progresso sintetico testuale */}
        <div className="hidden md:flex items-center gap-3 text-xs text-[#666666] whitespace-nowrap shrink-0">
          <span>Percorso laboratorio</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tech font-semibold text-[#333333]">
            {completedCount}/{totalModules} completati
          </span>
          {isTeacherMode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#079964]">Modalità Docente attiva</span>
            </>
          )}
        </div>

        {/* Zone 3: Azioni primarie richieste */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenTeacherModal}
            aria-label="Area Docente"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isTeacherMode
                ? 'bg-[#079964]/10 border-[#079964] text-[#079964]'
                : 'bg-[#FFFFFF] border-[#E0DAD0] text-[#666666] hover:text-[#333333] hover:border-[#333333]/40'
            }`}
          >
            {isTeacherMode ? (
              <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Area Docente</span>
            <span className="sm:hidden">Docente</span>
          </button>

          <button
            type="button"
            onClick={onOpenExportModal}
            aria-label="Esporta Scheda Risultati"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium bg-[#333333] hover:bg-[#1a1a1a] text-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Esporta Scheda Risultati</span>
            <span className="sm:hidden">Esporta</span>
          </button>
        </div>
      </div>
    </header>
  );
}
