import { useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import type {
  ExerciseConfig,
  ModuleCompletionResult,
  ModuleDefinition,
} from '../../types/module';
import type { DashboardStats, StudentIdentity } from '../storage';

interface ExportReportModalProps {
  studentInfo: StudentIdentity;
  onUpdateStudentInfo: (info: StudentIdentity) => void;
  modules: ModuleDefinition[];
  resolvedConfigs: Record<string, ExerciseConfig>;
  completions: Record<string, ModuleCompletionResult>;
  stats: DashboardStats;
  onClose: () => void;
}

export function ExportReportModal({
  studentInfo,
  onUpdateStudentInfo,
  modules,
  resolvedConfigs,
  completions,
  stats,
  onClose,
}: ExportReportModalProps) {
  const [firstName, setFirstName] = useState(studentInfo.firstName);
  const [lastName, setLastName] = useState(studentInfo.lastName);
  const [schoolClass, setSchoolClass] = useState(studentInfo.schoolClass);
  const [validationError, setValidationError] = useState<string | null>(null);

  const todayFormatted = new Intl.DateTimeFormat('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const validateAndSync = (): boolean => {
    const f = firstName.trim();
    const l = lastName.trim();
    const c = schoolClass.trim();
    if (!f || !l || !c) {
      setValidationError('Inserisci Nome, Cognome e Classe prima di esportare la scheda.');
      return false;
    }
    setValidationError(null);
    onUpdateStudentInfo({ firstName: f, lastName: l, schoolClass: c });
    return true;
  };

  const handlePrint = () => {
    if (!validateAndSync()) return;
    window.print();
  };

  const handleDownloadText = () => {
    if (!validateAndSync()) return;
    const lines = [
      'IIS DELLA VALDICHIANA — INDIRIZZO GRAFICA E COMUNICAZIONE',
      'iNpara · Scheda Riepilogativa Risultati Laboratorio',
      '--------------------------------------------------------',
      `Studente: ${firstName.trim()} ${lastName.trim()}`,
      `Classe: ${schoolClass.trim()}`,
      `Data: ${todayFormatted}`,
      `Livelli completati: ${stats.completedCount}/${stats.totalModules}`,
      `Punteggio medio: ${stats.completedCount > 0 ? `${stats.averageScore}/100` : 'N/D'}`,
      '',
      'DETTAGLIO MODULI:',
      ...modules.map((mod) => {
        const cfg = resolvedConfigs[mod.id] ?? mod.defaultConfig;
        const res = completions[mod.id];
        if (!res) {
          return `- ${cfg.title}: Non ancora completato`;
        }
        const dateStr = new Intl.DateTimeFormat('it-IT').format(new Date(res.completedAt));
        return `- ${cfg.title}: ${res.score}/100 (${res.passed ? 'Superato' : 'Da rivedere'}) · ${dateStr}`;
      }),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iNpara-scheda-${lastName.trim().toLowerCase()}-${schoolClass.trim().toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Esporta Scheda Risultati"
      className="fixed inset-0 z-50 bg-[#333333]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="bg-[#FFFFFF] border border-[#333333] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header modale */}
        <div className="no-print px-6 py-4 border-b border-[#E0DAD0] bg-[#FAF7F2] flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tech text-[#666666]">Consegna per il Docente</div>
            <h2 className="font-display text-lg font-bold text-[#333333]">
              Esporta Scheda Risultati
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Esporta Scheda Risultati"
            className="p-2 border border-[#E0DAD0] bg-[#FFFFFF] hover:bg-[#F3EFE6] text-[#333333] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Form dati studente */}
          <div className="no-print grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="report-first-name" className="block text-xs font-medium text-[#333333] mb-1">
                Nome
              </label>
              <input
                id="report-first-name"
                type="text"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  setValidationError(null);
                }}
                placeholder="Es. Marco"
                className="w-full px-3 py-2 text-sm border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333] focus:outline-none focus:border-[#333333]"
              />
            </div>

            <div>
              <label htmlFor="report-last-name" className="block text-xs font-medium text-[#333333] mb-1">
                Cognome
              </label>
              <input
                id="report-last-name"
                type="text"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  setValidationError(null);
                }}
                placeholder="Es. Rossi"
                className="w-full px-3 py-2 text-sm border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333] focus:outline-none focus:border-[#333333]"
              />
            </div>

            <div>
              <label htmlFor="report-class" className="block text-xs font-medium text-[#333333] mb-1">
                Classe
              </label>
              <input
                id="report-class"
                type="text"
                value={schoolClass}
                onChange={(e) => {
                  setSchoolClass(e.target.value);
                  setValidationError(null);
                }}
                placeholder="Es. 4G Grafica"
                className="w-full px-3 py-2 text-sm border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333] focus:outline-none focus:border-[#333333]"
              />
            </div>
          </div>

          {validationError && (
            <div role="alert" className="no-print p-3 bg-[#E32B40]/10 border border-[#E32B40] text-xs font-medium text-[#E32B40]">
              {validationError}
            </div>
          )}

          {/* Anteprima Scheda Stampabile (@media print) */}
          <div className="print-only-sheet border border-[#333333] bg-[#FAF7F2] p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#333333]/25">
              <div>
                <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#666666]">
                  IIS Valdichiana · Grafica &amp; Comunicazione
                </div>
                <h3 className="font-display text-xl font-bold text-[#333333] mt-0.5">
                  iNpara — Scheda Risultati Laboratorio
                </h3>
              </div>
              <div className="text-right text-xs font-mono-tech text-[#666666]">
                <div>Data: {todayFormatted}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-sm border-b border-[#E0DAD0] pb-4">
              <div>
                <div className="text-[11px] text-[#666666]">Studente</div>
                <div className="font-semibold text-[#333333]">
                  {firstName.trim() || lastName.trim()
                    ? `${firstName.trim()} ${lastName.trim()}`.trim()
                    : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#666666]">Classe</div>
                <div className="font-semibold text-[#333333]">{schoolClass.trim() || '—'}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#666666]">Media Complessiva</div>
                <div className="font-mono-tech font-bold text-[#333333]">
                  {stats.completedCount > 0 ? `${stats.averageScore}/100` : '—'}
                </div>
              </div>
            </div>

            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#333333]/30 text-xs font-mono-tech text-[#666666]">
                  <th className="py-2 pr-3 font-medium">Modulo</th>
                  <th className="py-2 px-3 font-medium">Esito</th>
                  <th className="py-2 pl-3 text-right font-medium">Punteggio</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((mod) => {
                  const cfg = resolvedConfigs[mod.id] ?? mod.defaultConfig;
                  const res = completions[mod.id];
                  return (
                    <tr key={mod.id} className="border-b border-[#E0DAD0]">
                      <td className="py-2.5 pr-3 font-medium text-[#333333]">{cfg.title}</td>
                      <td className="py-2.5 px-3 text-xs">
                        {res ? (
                          <span className={res.passed ? 'text-[#079964] font-medium' : 'text-[#E32B40] font-medium'}>
                            {res.passed ? 'Superato' : 'Da rivedere'}
                          </span>
                        ) : (
                          <span className="text-[#666666]">Non svolto</span>
                        )}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono-tech font-semibold text-[#333333]">
                        {res ? `${res.score}/100` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Azioni footer */}
        <div className="no-print px-6 py-4 border-t border-[#E0DAD0] bg-[#FAF7F2] flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleDownloadText}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#333333] bg-[#FFFFFF] hover:bg-[#F3EFE6] text-[#333333] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Scarica Riepilogo (.txt)</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#333333] hover:bg-[#1a1a1a] text-[#FAF7F2] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Stampa / Salva PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
