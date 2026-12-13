import type { ModuleDefinition } from '../../../types/module';
import { OpticalCenterWorkspace } from './OpticalCenterWorkspace';
import { OpticalTheoryDiagram } from './TheoryDiagrams';

export const level0OpticalCenterModule: ModuleDefinition = {
  id: 'level-0-optical-center',
  macroArea: 'composizione',
  order: 0,
  defaultConfig: {
    id: 'level-0-optical-center',
    title: 'Livello 0: Centro Ottico vs Centro Geometrico',
    subtitle: 'Compensazione della gravità visiva e percezione dell’equilibrio sul formato',
    difficulty: 'Base',
    estimatedMinutes: 8,
    passingScore: 60,
    brief:
      'Allena l’occhio a distinguere il centro matematico misurato dal software dal vero punto di equilibrio percepito dall’osservatore.',
    theoryCards: [
      {
        id: 'theory-gravity',
        subtitle: 'Principio 01 · Gravità visiva',
        title: 'Perché il centro matematico sembra cadere',
        body: 'Quando un software centra un oggetto al 50% esatto dell’altezza, il nostro sistema visivo lo percepisce leggermente scivolato verso il basso. L’occhio umano legge il campo visivo dall’alto verso il basso e interpreta la metà inferiore come più “pesante”.',
        keyTakeaway:
          'Un elemento centrato matematicamente su un poster appare quasi sempre depresso rispetto al suo baricentro percettivo.',
        diagramId: 'diagram-gravity',
      },
      {
        id: 'theory-optical-zone',
        subtitle: 'Principio 02 · Correzione ottica',
        title: 'La regola del sollevamento del 3–5%',
        body: 'Per far percepire un soggetto al centro perfetto di un manifesto, una copertina o un biglietto da visita, il grafico lo solleva leggermente sopra la linea mediana geometrica: in genere tra il 3% e il 5% dell’altezza totale del formato.',
        keyTakeaway:
          'Più spazio respira sotto l’oggetto rispetto al margine superiore, più la composizione risulta stabile e autorevole.',
        diagramId: 'diagram-optical-zone',
      },
      {
        id: 'theory-asymmetric',
        subtitle: 'Principio 03 · Geometria delle forme',
        title: 'Allineamento del software vs forma asimmetrica',
        body: 'I programmi di grafica calcolano il centro usando il rettangolo di ingombro (bounding box), ignorando la distribuzione reale della massa. Un triangolo con la punta in alto concentra il peso nella base e richiede una compensazione ottica ancora più marcata.',
        keyTakeaway:
          'Non fidarti ciecamente dello strumento “Allinea al centro”: valuta sempre dove cade il peso visivo della forma.',
        diagramId: 'diagram-asymmetric',
      },
    ],
    steps: [
      {
        id: 'step-1-circle',
        label: 'Cerchio su Poster',
        brief:
          'Trascina il cerchio rosso corallo sul manifesto verticale 3:4 fino a trovare il punto in cui ti appare perfettamente centrato ed equilibrato.',
        targetXPercent: 50,
        targetYPercent: 46,
        tolerancePercent: 2.5,
        hint: 'Prova a disattivare la griglia in una prima prova per affidarti all’occhio, poi verifica lo scarto dal 50%.',
      },
      {
        id: 'step-2-triangle',
        label: 'Triangolo su Cartolina',
        brief:
          'Posiziona il triangolo ciano sul formato orizzontale 4:3. La sua base larga sposta il baricentro verso il basso: compensa in modo adeguato.',
        targetXPercent: 50,
        targetYPercent: 44.5,
        tolerancePercent: 2.8,
        hint: 'Il rettangolo di ingombro del triangolo inganna i software: guarda dove si concentra la massa blu.',
      },
      {
        id: 'step-3-typography',
        label: 'Blocco Titolo',
        brief:
          'Bilancia questo blocco tipografico su un manifesto minimale. Trova il centro ottico considerando il peso del titolo rispetto al filetto e al sottotitolo.',
        targetXPercent: 50,
        targetYPercent: 45.5,
        tolerancePercent: 2.8,
        hint: 'Il titolo maiuscolo ha la massa maggiore nella parte alta del blocco, mentre il sottotitolo crea aria sotto.',
      },
    ],
    params: {
      opticalOffsetReferencePercent: 4,
    },
  },
  WorkspaceComponent: OpticalCenterWorkspace,
  TheoryDiagramComponent: OpticalTheoryDiagram,
};
