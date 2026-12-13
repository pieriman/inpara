import { useState, type ComponentType } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { TheoryCard } from '../../types/module';

interface TheoryModalProps {
  title: string;
  cards: TheoryCard[];
  DiagramComponent?: ComponentType<{ diagramId: string }>;
  onClose: () => void;
}

export function TheoryModal({
  title,
  cards,
  DiagramComponent,
  onClose,
}: TheoryModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = cards[activeIndex] ?? cards[0];

  if (!current) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Teoria e Principi: ${title}`}
      className="fixed inset-0 z-50 bg-[#333333]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="bg-[#FFFFFF] border border-[#333333] w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E0DAD0] bg-[#FAF7F2] flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tech text-[#666666]">
              Teoria &amp; Principi · Scheda {activeIndex + 1} di {cards.length}
            </div>
            <h2 className="font-display text-lg font-bold text-[#333333]">{title}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Teoria e Principi"
            className="p-2 border border-[#E0DAD0] bg-[#FFFFFF] hover:bg-[#F3EFE6] text-[#333333] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Schede navigabili */}
        <div className="px-6 pt-3 flex items-center gap-5 overflow-x-auto border-b border-[#E0DAD0] bg-[#FFFFFF]">
          {cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                idx === activeIndex
                  ? 'border-[#333333] text-[#333333]'
                  : 'border-transparent text-[#666666] hover:text-[#333333]'
              }`}
            >
              {card.subtitle}
            </button>
          ))}
        </div>

        {/* Contenuto della scheda */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          <div className="space-y-0.5">
            <div className="text-xs font-mono-tech text-[#1796D4] font-medium">
              {current.subtitle}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#333333]">{current.title}</h3>
          </div>

          {DiagramComponent && (
            <div className="w-full max-w-[440px] mx-auto">
              <DiagramComponent diagramId={current.diagramId} />
            </div>
          )}

          <p className="text-sm text-[#333333] leading-relaxed">{current.body}</p>

          <div className="bg-[#F3EFE6] border border-[#E0DAD0] p-3.5">
            <div className="text-xs font-mono-tech font-semibold text-[#333333] mb-0.5">
              Regola di studio
            </div>
            <p className="text-xs sm:text-sm text-[#333333] font-medium leading-relaxed">
              {current.keyTakeaway}
            </p>
          </div>
        </div>

        {/* Footer navigazione */}
        <div className="px-6 py-4 border-t border-[#E0DAD0] bg-[#FAF7F2] flex items-center justify-between gap-4">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E0DAD0] bg-[#FFFFFF] text-[#333333] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Precedente</span>
          </button>

          {activeIndex < cards.length - 1 ? (
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(cards.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#333333] text-[#FAF7F2] hover:bg-[#1a1a1a] cursor-pointer"
            >
              <span>Scheda successiva</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium bg-[#079964] text-[#FFFFFF] hover:bg-[#068255] cursor-pointer"
            >
              Torna al Tavolo da Disegno
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
