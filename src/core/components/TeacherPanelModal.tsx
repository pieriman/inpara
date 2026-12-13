import { useRef, useState } from 'react';
import { Download, Lock, RotateCcw, Save, Trash2, Unlock, Upload, X } from 'lucide-react';
import type { ExerciseConfig, ModuleDefinition } from '../../types/module';
import {
  parseImportedTeacherConfig,
  resolveModuleConfig,
  type TeacherPersistedState,
} from '../storage';

const DEFAULT_TEACHER_PIN = '2026';

interface TeacherPanelModalProps {
  isTeacherMode: boolean;
  onSetTeacherMode: (active: boolean) => void;
  teacherState: TeacherPersistedState;
  onUpdateTeacherState: (next: TeacherPersistedState) => void;
  onResetStudentProgress: () => void;
  modules: ModuleDefinition[];
  onClose: () => void;
}

export function TeacherPanelModal({
  isTeacherMode,
  onSetTeacherMode,
  teacherState,
  onUpdateTeacherState,
  onResetStudentProgress,
  modules,
  onClose,
}: TeacherPanelModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [selectedModuleId, setSelectedModuleId] = useState(modules[0]?.id ?? '');
  const [draftConfig, setDraftConfig] = useState<ExerciseConfig | null>(() => {
    const mod = modules[0];
    return mod ? resolveModuleConfig(mod, teacherState.customConfigs) : null;
  });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmResetProgress, setConfirmResetProgress] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedModule = modules.find((m) => m.id === selectedModuleId) ?? modules[0];

  const handleSelectModule = (modId: string) => {
    setSelectedModuleId(modId);
    const mod = modules.find((m) => m.id === modId);
    if (mod) {
      setDraftConfig(resolveModuleConfig(mod, teacherState.customConfigs));
    }
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEFAULT_TEACHER_PIN) {
      setPinError(null);
      onSetTeacherMode(true);
      setPinInput('');
    } else {
      setPinError('PIN non valido. Riprova.');
    }
  };

  const handleToggleUnlockAll = () => {
    onUpdateTeacherState({
      ...teacherState,
      unlockAllLevels: !teacherState.unlockAllLevels,
    });
  };

  const handleSaveDraftConfig = () => {
    if (!draftConfig || !selectedModule) return;
    onUpdateTeacherState({
      ...teacherState,
      customConfigs: {
        ...teacherState.customConfigs,
        [selectedModule.id]: draftConfig,
      },
    });
    setErrorMessage(null);
    setStatusMessage('Configurazione salvata e applicata al modulo.');
  };

  const handleRestoreDefaults = () => {
    if (!selectedModule) return;
    const nextCustoms = { ...teacherState.customConfigs };
    delete nextCustoms[selectedModule.id];
    onUpdateTeacherState({
      ...teacherState,
      customConfigs: nextCustoms,
    });
    setDraftConfig(structuredClone(selectedModule.defaultConfig));
    setErrorMessage(null);
    setStatusMessage('Ripristinati i testi e i parametri predefiniti del modulo.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(teacherState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inpara-config-docente.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage('Configurazione esportata in JSON.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseImportedTeacherConfig(String(reader.result ?? ''));
        onUpdateTeacherState(imported);
        if (selectedModule) {
          setDraftConfig(resolveModuleConfig(selectedModule, imported.customConfigs));
        }
        setErrorMessage(null);
        setStatusMessage('Configurazione importata con successo.');
      } catch (err) {
        setStatusMessage(null);
        setErrorMessage(
          err instanceof Error ? err.message : 'Errore durante la lettura del file JSON.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Area Docente"
      className="fixed inset-0 z-50 bg-[#333333]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div className="bg-[#FFFFFF] border border-[#333333] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E0DAD0] bg-[#FAF7F2] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {isTeacherMode ? (
              <Unlock className="w-4 h-4 text-[#079964]" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4 text-[#333333]" aria-hidden="true" />
            )}
            <div>
              <div className="text-xs font-mono-tech text-[#666666]">
                Pannello di Controllo Didattico
              </div>
              <h2 className="font-display text-lg font-bold text-[#333333]">Area Docente</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isTeacherMode && (
              <button
                type="button"
                onClick={() => onSetTeacherMode(false)}
                className="px-3 py-1.5 text-xs font-medium border border-[#E0DAD0] bg-[#FFFFFF] hover:bg-[#F3EFE6] text-[#666666] cursor-pointer"
              >
                Disattiva Sessione Docente
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi Area Docente"
              className="p-2 border border-[#E0DAD0] bg-[#FFFFFF] hover:bg-[#F3EFE6] text-[#333333] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Corpo */}
        {!isTeacherMode ? (
          <form onSubmit={handlePinSubmit} className="p-8 max-w-md mx-auto w-full space-y-5">
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-bold text-[#333333]">
                Accesso riservato al docente
              </h3>
              <p className="text-sm text-[#666666]">
                Inserisci il PIN di laboratorio per sbloccare tutti i livelli alla LIM, personalizzare
                i brief o esportare la configurazione.
              </p>
            </div>

            <div>
              <label htmlFor="teacher-pin-input" className="block text-xs font-medium text-[#333333] mb-1.5">
                PIN Docente
              </label>
              <input
                id="teacher-pin-input"
                type="password"
                inputMode="numeric"
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(null);
                }}
                placeholder="Inserisci PIN (predefinito: 2026)"
                className="w-full px-3.5 py-2.5 text-sm font-mono-tech border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333] focus:outline-none focus:border-[#333333]"
              />
            </div>

            {pinError && (
              <div role="alert" className="p-3 bg-[#E32B40]/10 border border-[#E32B40] text-xs font-medium text-[#E32B40]">
                {pinError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#333333] hover:bg-[#1a1a1a] text-[#FAF7F2] text-sm font-medium cursor-pointer"
            >
              Accedi al Pannello
            </button>
          </form>
        ) : (
          <div className="p-6 overflow-y-auto space-y-6">
            {/* Controlli globali di sessione */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-[#E0DAD0] bg-[#FAF7F2] p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-display text-sm font-bold text-[#333333]">
                    Sblocca tutti i livelli
                  </div>
                  <p className="text-xs text-[#666666] mt-0.5">
                    Consente di proiettare alla LIM qualsiasi modulo senza prerequisiti.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={teacherState.unlockAllLevels}
                  onClick={handleToggleUnlockAll}
                  className={`px-3.5 py-1.5 text-xs font-mono-tech font-semibold border transition-colors shrink-0 cursor-pointer ${
                    teacherState.unlockAllLevels
                      ? 'bg-[#079964] border-[#079964] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] border-[#E0DAD0] text-[#666666]'
                  }`}
                >
                  {teacherState.unlockAllLevels ? 'ATTIVO' : 'SPENTO'}
                </button>
              </div>

              <div className="border border-[#E0DAD0] bg-[#FAF7F2] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#333333] bg-[#FFFFFF] hover:bg-[#F3EFE6] text-[#333333] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Esporta Config (.json)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E0DAD0] bg-[#FFFFFF] hover:bg-[#F3EFE6] text-[#333333] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Importa (.json)</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </div>

                {!confirmResetProgress ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetProgress(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E32B40]/50 text-[#E32B40] bg-[#FFFFFF] hover:bg-[#E32B40]/5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Azzera progressi studente</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetStudentProgress();
                        setConfirmResetProgress(false);
                        setStatusMessage('Progressi studente azzerati.');
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold bg-[#E32B40] text-[#FFFFFF] cursor-pointer"
                    >
                      Conferma azzeramento
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetProgress(false)}
                      className="px-2.5 py-1.5 text-xs border border-[#E0DAD0] bg-[#FFFFFF] text-[#333333] cursor-pointer"
                    >
                      Annulla
                    </button>
                  </div>
                )}
              </div>
            </div>

            {statusMessage && (
              <div role="status" className="p-3 bg-[#079964]/10 border border-[#079964] text-xs font-medium text-[#079964]">
                {statusMessage}
              </div>
            )}

            {errorMessage && (
              <div role="alert" className="p-3 bg-[#E32B40]/10 border border-[#E32B40] text-xs font-medium text-[#E32B40]">
                {errorMessage}
              </div>
            )}

            {/* Editor Contenuti Data-Driven */}
            {draftConfig && (
              <div className="border border-[#E0DAD0] p-5 space-y-5 bg-[#FFFFFF]">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E0DAD0]">
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-[#333333]">
                      Editor Contenuti Data-Driven
                    </h3>
                    <p className="text-xs text-[#666666]">
                      Personalizza titoli, brief, coordinate target e schede teoriche del modulo.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="teacher-module-select" className="text-xs font-medium text-[#666666]">
                      Modulo:
                    </label>
                    <select
                      id="teacher-module-select"
                      value={selectedModuleId}
                      onChange={(e) => handleSelectModule(e.target.value)}
                      className="px-3 py-1.5 text-xs border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333]"
                    >
                      {modules.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.defaultConfig.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Campi principali modulo */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="cfg-title" className="block text-xs font-medium text-[#333333] mb-1">
                      Titolo Livello
                    </label>
                    <input
                      id="cfg-title"
                      type="text"
                      value={draftConfig.title}
                      onChange={(e) => setDraftConfig({ ...draftConfig, title: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cfg-passing" className="block text-xs font-medium text-[#333333] mb-1">
                      Soglia Superamento (/100)
                    </label>
                    <input
                      id="cfg-passing"
                      type="number"
                      min={10}
                      max={100}
                      value={draftConfig.passingScore}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          passingScore: Math.min(100, Math.max(10, Number(e.target.value) || 60)),
                        })
                      }
                      className="w-full px-3 py-2 text-sm font-mono-tech border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cfg-brief" className="block text-xs font-medium text-[#333333] mb-1">
                    Brief Generale
                  </label>
                  <textarea
                    id="cfg-brief"
                    rows={2}
                    value={draftConfig.brief}
                    onChange={(e) => setDraftConfig({ ...draftConfig, brief: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#E0DAD0] bg-[#FAF7F2] text-[#333333]"
                  />
                </div>

                {/* Editor Step */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#333333]">
                    Parametri delle Prove ({draftConfig.steps.length})
                  </div>
                  <div className="space-y-3">
                    {draftConfig.steps.map((step, idx) => (
                      <div key={step.id} className="border border-[#E0DAD0] bg-[#FAF7F2] p-3.5 space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-1">
                            <label className="block text-[11px] text-[#666666] mb-1">
                              Nome Prova {idx + 1}
                            </label>
                            <input
                              type="text"
                              value={step.label}
                              onChange={(e) => {
                                const steps = [...draftConfig.steps];
                                steps[idx] = { ...step, label: e.target.value };
                                setDraftConfig({ ...draftConfig, steps });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs border border-[#E0DAD0] bg-[#FFFFFF]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#666666] mb-1">
                              Target X (%)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min={15}
                              max={85}
                              value={step.targetXPercent}
                              onChange={(e) => {
                                const steps = [...draftConfig.steps];
                                steps[idx] = {
                                  ...step,
                                  targetXPercent: Number(e.target.value) || 50,
                                };
                                setDraftConfig({ ...draftConfig, steps });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs font-mono-tech border border-[#E0DAD0] bg-[#FFFFFF]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#666666] mb-1">
                              Target Y (%)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min={15}
                              max={85}
                              value={step.targetYPercent}
                              onChange={(e) => {
                                const steps = [...draftConfig.steps];
                                steps[idx] = {
                                  ...step,
                                  targetYPercent: Number(e.target.value) || 46,
                                };
                                setDraftConfig({ ...draftConfig, steps });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs font-mono-tech border border-[#E0DAD0] bg-[#FFFFFF]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#666666] mb-1">
                              Tolleranza (%)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min={1}
                              max={15}
                              value={step.tolerancePercent}
                              onChange={(e) => {
                                const steps = [...draftConfig.steps];
                                steps[idx] = {
                                  ...step,
                                  tolerancePercent: Number(e.target.value) || 2.5,
                                };
                                setDraftConfig({ ...draftConfig, steps });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs font-mono-tech border border-[#E0DAD0] bg-[#FFFFFF]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] text-[#666666] mb-1">
                            Consegna della prova
                          </label>
                          <input
                            type="text"
                            value={step.brief}
                            onChange={(e) => {
                              const steps = [...draftConfig.steps];
                              steps[idx] = { ...step, brief: e.target.value };
                              setDraftConfig({ ...draftConfig, steps });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#E0DAD0] bg-[#FFFFFF]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Editor Schede di Teoria */}
                {draftConfig.theoryCards.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[#333333]">
                      Schede di Teoria ({draftConfig.theoryCards.length})
                    </div>
                    <div className="space-y-3">
                      {draftConfig.theoryCards.map((card, idx) => (
                        <div key={card.id} className="border border-[#E0DAD0] bg-[#FAF7F2] p-3.5 space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] text-[#666666] mb-1">
                                Titolo Scheda {idx + 1}
                              </label>
                              <input
                                type="text"
                                value={card.title}
                                onChange={(e) => {
                                  const theoryCards = [...draftConfig.theoryCards];
                                  theoryCards[idx] = { ...card, title: e.target.value };
                                  setDraftConfig({ ...draftConfig, theoryCards });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs border border-[#E0DAD0] bg-[#FFFFFF]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] text-[#666666] mb-1">
                                Sottotitolo
                              </label>
                              <input
                                type="text"
                                value={card.subtitle}
                                onChange={(e) => {
                                  const theoryCards = [...draftConfig.theoryCards];
                                  theoryCards[idx] = { ...card, subtitle: e.target.value };
                                  setDraftConfig({ ...draftConfig, theoryCards });
                                }}
                                className="w-full px-2.5 py-1.5 text-xs border border-[#E0DAD0] bg-[#FFFFFF]"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] text-[#666666] mb-1">
                              Spiegazione
                            </label>
                            <textarea
                              rows={2}
                              value={card.body}
                              onChange={(e) => {
                                const theoryCards = [...draftConfig.theoryCards];
                                theoryCards[idx] = { ...card, body: e.target.value };
                                setDraftConfig({ ...draftConfig, theoryCards });
                              }}
                              className="w-full px-2.5 py-1.5 text-xs border border-[#E0DAD0] bg-[#FFFFFF]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Azioni salvataggio editor */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleRestoreDefaults}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E0DAD0] bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#333333] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ripristina Predefiniti</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveDraftConfig}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium bg-[#333333] hover:bg-[#1a1a1a] text-[#FAF7F2] cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salva Modifiche</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
