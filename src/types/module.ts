import type { ComponentType } from 'react';

/**
 * Identificativi delle tre macro-aree didattiche del percorso iNpara.
 */
export type MacroAreaId = 'composizione' | 'tipografia' | 'colore';

/**
 * Livelli di difficoltà standard per ogni micro-modulo.
 */
export type DifficultyLevel = 'Base' | 'Intermedio' | 'Avanzato';

/**
 * Singola scheda di teoria visiva mostrata nella modale "Teoria & Principi".
 */
export interface TheoryCard {
  /** Identificativo univoco della scheda */
  id: string;
  /** Titolo concettuale della scheda */
  title: string;
  /** Breve etichetta introduttiva */
  subtitle: string;
  /** Spiegazione tecnica chiara e sintetica (adatta a studenti 16-19 anni) */
  body: string;
  /** Sintesi operativa da ricordare in laboratorio */
  keyTakeaway: string;
  /** Chiave del diagramma SVG associato nel modulo */
  diagramId: string;
}

/**
 * Configurazione di un singolo sotto-step interattivo all'interno di un modulo.
 * Permette al Pannello Docente di modificare testi, coordinate ideali e tolleranze.
 */
export interface ExerciseStepConfig {
  id: string;
  label: string;
  brief: string;
  /** Coordinata orizzontale ideale (percentuale 0-100 rispetto al foglio) */
  targetXPercent: number;
  /** Coordinata verticale ideale (percentuale 0-100 rispetto al foglio) */
  targetYPercent: number;
  /** Raggio di tolleranza per il punteggio massimo (percentuale) */
  tolerancePercent: number;
  /** Suggerimento tecnico facoltativo */
  hint?: string;
}

/**
 * Parametri configurabili di un esercizio ("cartuccia" dati).
 * Separati dalla logica di rendering per essere modificati dal Pannello Docente
 * ed esportati/importati in JSON.
 */
export interface ExerciseConfig {
  id: string;
  title: string;
  subtitle: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  /** Punteggio minimo (0-100) per considerare il livello superato e sbloccare il successivo */
  passingScore: number;
  /** Consegna generale del livello */
  brief: string;
  /** Schede visive di teoria */
  theoryCards: TheoryCard[];
  /** Sotto-step progressivi dell'esercizio */
  steps: ExerciseStepConfig[];
  /** Parametri numerici o testuali specifici del modulo */
  params: Record<string, number | string | boolean>;
}

/**
 * Risultato prodotto da un modulo al completamento dell'esercizio.
 */
export interface ModuleCompletionResult {
  moduleId: string;
  score: number;
  passed: boolean;
  completedAt: string;
  details?: string;
}

/**
 * Props standard iniettate dal Core nel componente Workspace di ciascun modulo.
 */
export interface ModuleWorkspaceProps {
  /** Configurazione attiva (eventualmente personalizzata dal docente) */
  config: ExerciseConfig;
  /** Callback chiamata al termine del livello per registrare punteggio e completamento */
  onComplete: (result: ModuleCompletionResult) => void;
  /** Indica se la Modalità Docente è attiva */
  isTeacherMode: boolean;
  /** Contatore incrementato dal Core quando l'utente preme "Ricomincia" */
  resetSignal: number;
  /** Stato del toggle griglia tecnica nella top bar del Tavolo da Disegno */
  showGrid: boolean;
}

/**
 * Contratto standard esportato da ogni cartuccia didattica in src/modules/*.
 */
export interface ModuleDefinition {
  id: string;
  macroArea: MacroAreaId;
  order: number;
  defaultConfig: ExerciseConfig;
  WorkspaceComponent: ComponentType<ModuleWorkspaceProps>;
  /** Componente opzionale per renderizzare i diagrammi SVG della teoria senza accoppiare il Core */
  TheoryDiagramComponent?: ComponentType<{ diagramId: string }>;
}

/**
 * Metadati descrittivi di una macro-area nella Dashboard.
 */
export interface MacroAreaMeta {
  id: MacroAreaId;
  indexLabel: string;
  title: string;
  description: string;
  accentColor: string;
  status: 'active' | 'coming_soon';
}

/**
 * Segnaposto per i livelli futuri mostrati nella roadmap della Dashboard.
 */
export interface RoadmapPlaceholder {
  id: string;
  macroArea: MacroAreaId;
  order: number;
  title: string;
  subtitle: string;
  difficulty: DifficultyLevel;
}
