import type { ExerciseConfig, ModuleCompletionResult, ModuleDefinition } from '../types/module';

export const STUDENT_PROGRESS_KEY = 'inpara_student_progress_v1';
export const TEACHER_CONFIG_KEY = 'inpara_teacher_config_v1';

export interface StudentIdentity {
  firstName: string;
  lastName: string;
  schoolClass: string;
}

export interface StudentProgressState {
  completions: Record<string, ModuleCompletionResult>;
  studentInfo: StudentIdentity;
}

export interface TeacherPersistedState {
  unlockAllLevels: boolean;
  customConfigs: Record<string, ExerciseConfig>;
}

export interface DashboardStats {
  totalModules: number;
  completedCount: number;
  passedCount: number;
  averageScore: number;
}

export const DEFAULT_STUDENT_PROGRESS: StudentProgressState = {
  completions: {},
  studentInfo: {
    firstName: '',
    lastName: '',
    schoolClass: '',
  },
};

export const DEFAULT_TEACHER_STATE: TeacherPersistedState = {
  unlockAllLevels: false,
  customConfigs: {},
};

function hasLocalStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadStudentProgress(): StudentProgressState {
  if (!hasLocalStorage()) {
    return structuredClone(DEFAULT_STUDENT_PROGRESS);
  }
  try {
    const raw = window.localStorage.getItem(STUDENT_PROGRESS_KEY);
    if (!raw) return structuredClone(DEFAULT_STUDENT_PROGRESS);
    const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
    return {
      completions: parsed.completions && typeof parsed.completions === 'object' ? parsed.completions : {},
      studentInfo: {
        firstName: parsed.studentInfo?.firstName ?? '',
        lastName: parsed.studentInfo?.lastName ?? '',
        schoolClass: parsed.studentInfo?.schoolClass ?? '',
      },
    };
  } catch {
    return structuredClone(DEFAULT_STUDENT_PROGRESS);
  }
}

export function saveStudentProgress(state: StudentProgressState): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(STUDENT_PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadTeacherState(): TeacherPersistedState {
  if (!hasLocalStorage()) {
    return structuredClone(DEFAULT_TEACHER_STATE);
  }
  try {
    const raw = window.localStorage.getItem(TEACHER_CONFIG_KEY);
    if (!raw) return structuredClone(DEFAULT_TEACHER_STATE);
    const parsed = JSON.parse(raw) as Partial<TeacherPersistedState>;
    return {
      unlockAllLevels: Boolean(parsed.unlockAllLevels),
      customConfigs:
        parsed.customConfigs && typeof parsed.customConfigs === 'object' ? parsed.customConfigs : {},
    };
  } catch {
    return structuredClone(DEFAULT_TEACHER_STATE);
  }
}

export function saveTeacherState(state: TeacherPersistedState): void {
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(TEACHER_CONFIG_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

/**
 * Risolve la configurazione attiva di un modulo fondendo il default con l'eventuale override del docente.
 */
export function resolveModuleConfig(
  module: ModuleDefinition,
  customConfigs: Record<string, ExerciseConfig>
): ExerciseConfig {
  const override = customConfigs[module.id];
  if (!override) {
    return structuredClone(module.defaultConfig);
  }
  return {
    ...module.defaultConfig,
    ...override,
    theoryCards:
      Array.isArray(override.theoryCards) && override.theoryCards.length > 0
        ? override.theoryCards
        : module.defaultConfig.theoryCards,
    steps:
      Array.isArray(override.steps) && override.steps.length > 0
        ? override.steps
        : module.defaultConfig.steps,
    params: {
      ...module.defaultConfig.params,
      ...(override.params ?? {}),
    },
  };
}

/**
 * Determina se un modulo è sbloccato per lo studente.
 * Il primo livello di ogni macro-area (order === 0) è sempre aperto;
 * i successivi richiedono il superamento del livello precedente oppure la modalità sblocco docente.
 */
export function isModuleUnlocked(
  module: ModuleDefinition,
  allModulesInArea: ModuleDefinition[],
  completions: Record<string, ModuleCompletionResult>,
  unlockAllLevels: boolean
): boolean {
  if (unlockAllLevels || module.order === 0) {
    return true;
  }
  const sorted = [...allModulesInArea].sort((a, b) => a.order - b.order);
  const idx = sorted.findIndex((m) => m.id === module.id);
  if (idx <= 0) return true;
  const previous = sorted[idx - 1];
  const prevResult = completions[previous.id];
  return Boolean(prevResult && prevResult.passed);
}

/**
 * Calcola le statistiche aggregate della Dashboard.
 */
export function computeDashboardStats(
  modules: ModuleDefinition[],
  completions: Record<string, ModuleCompletionResult>
): DashboardStats {
  const totalModules = modules.length;
  const completedResults = modules
    .map((m) => completions[m.id])
    .filter((r): r is ModuleCompletionResult => Boolean(r));

  const completedCount = completedResults.length;
  const passedCount = completedResults.filter((r) => r.passed).length;
  const averageScore =
    completedCount > 0
      ? Math.round(completedResults.reduce((acc, r) => acc + r.score, 0) / completedCount)
      : 0;

  return {
    totalModules,
    completedCount,
    passedCount,
    averageScore,
  };
}

/**
 * Valida e interpreta un JSON esportato dal Pannello Docente.
 */
export function parseImportedTeacherConfig(rawJson: string): TeacherPersistedState {
  const parsed = JSON.parse(rawJson) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Il file JSON non contiene una configurazione valida.');
  }
  const obj = parsed as Partial<TeacherPersistedState>;
  if (
    typeof obj.unlockAllLevels !== 'boolean' &&
    (!obj.customConfigs || typeof obj.customConfigs !== 'object')
  ) {
    throw new Error('Struttura di configurazione iNpara non riconosciuta.');
  }
  const customConfigs: Record<string, ExerciseConfig> = {};
  if (obj.customConfigs && typeof obj.customConfigs === 'object') {
    for (const [key, cfg] of Object.entries(obj.customConfigs)) {
      if (cfg && typeof cfg === 'object' && typeof cfg.title === 'string' && typeof cfg.brief === 'string') {
        customConfigs[key] = cfg;
      }
    }
  }
  return {
    unlockAllLevels: Boolean(obj.unlockAllLevels),
    customConfigs,
  };
}
