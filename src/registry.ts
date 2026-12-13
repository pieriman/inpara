import type { MacroAreaMeta, ModuleDefinition, RoadmapPlaceholder } from './types/module';
import { level0OpticalCenterModule } from './modules/composition/level-0-optical-center';

/**
 * Registro centrale delle cartucce didattiche attive.
 * Per aggiungere un nuovo livello, importarlo qui e inserirlo in REGISTERED_MODULES.
 */
export const REGISTERED_MODULES: ModuleDefinition[] = [level0OpticalCenterModule];

/**
 * Definizione delle 3 macro-aree del percorso formativo.
 */
export const MACRO_AREAS: MacroAreaMeta[] = [
  {
    id: 'composizione',
    indexLabel: '01.',
    title: '01. Composizione',
    description:
      'Equilibrio percettivo, pesi visivi, gerarchia dell’informazione, gabbie modulari e lettura del formato.',
    accentColor: '#E32B40',
    status: 'active',
  },
  {
    id: 'tipografia',
    indexLabel: '02.',
    title: '02. Tipografia & Font',
    description:
      'Anatomia del carattere, crenatura ottica, accoppiamenti tipografici e micro-leggibilità editoriale.',
    accentColor: '#1796D4',
    status: 'coming_soon',
  },
  {
    id: 'colore',
    indexLabel: '03.',
    title: '03. Teoria del Colore',
    description:
      'Contrasti percettivi, sintesi sottrattiva per la stampa, sovrastampa tipografica e gerarchia cromatica.',
    accentColor: '#079964',
    status: 'coming_soon',
  },
];

/**
 * Roadmap dei prossimi livelli previsti nell'area Composizione (segnaposto "In sviluppo").
 */
export const ROADMAP_PLACEHOLDERS: RoadmapPlaceholder[] = [
  {
    id: 'level-1-weights-balance',
    macroArea: 'composizione',
    order: 1,
    title: 'Livello 1: Pesi ed Equilibrio',
    subtitle: 'Bilanciamento asimmetrico tra masse cromatiche, vuoti e tensione ai margini',
    difficulty: 'Base',
  },
  {
    id: 'level-2-visual-hierarchy',
    macroArea: 'composizione',
    order: 2,
    title: 'Livello 2: Gerarchia Visiva',
    subtitle: 'Percorso di lettura Z/F, contrasto di scala e ordine di scansione',
    difficulty: 'Intermedio',
  },
  {
    id: 'level-3-grids-proportions',
    macroArea: 'composizione',
    order: 3,
    title: 'Livello 3: Griglie e Proporzioni',
    subtitle: 'Sistemi svizzeri, moduli, colonne e rapporti canonici di pagina',
    difficulty: 'Intermedio',
  },
  {
    id: 'level-4-real-briefs',
    macroArea: 'composizione',
    order: 4,
    title: 'Livello 4: Stili e Brief Reali',
    subtitle: 'Progettazione completa da brief di studio: locandina, copertina ed editoriale',
    difficulty: 'Avanzato',
  },
];
