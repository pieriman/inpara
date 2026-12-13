import type { ExerciseStepConfig } from '../../../types/module';

export interface PointPercent {
  x: number;
  y: number;
}

export type OpticalDiagnosis =
  | 'balanced'
  | 'too-low'
  | 'too-high'
  | 'off-axis'
  | 'slightly-off';

export interface OpticalEvaluationResult {
  stepId: string;
  studentPos: PointPercent;
  geometricCenter: PointPercent;
  idealOpticalCenter: PointPercent;
  /** Scarto orizzontale dal centro ottico ideale (in punti percentuali del formato) */
  dxFromOptical: number;
  /** Scarto verticale dal centro ottico ideale (+ significa più in basso, - più in alto) */
  dyFromOptical: number;
  /** Scarto verticale dal centro geometrico 50% (- significa sopra il centro matematico) */
  dyFromGeometric: number;
  /** Distanza totale dal centro ottico ideale */
  radialErrorPercent: number;
  score: number;
  passed: boolean;
  stars: 1 | 2 | 3;
  diagnosis: OpticalDiagnosis;
  headline: string;
  whatWorks: string;
  whatToImprove: string;
}

export interface StepVisualPreset {
  id: string;
  aspectRatioClass: string;
  aspectLabel: string;
  shapeType: 'circle' | 'triangle' | 'typography';
  initialPos: PointPercent;
}

export const STEP_VISUAL_PRESETS: Record<string, StepVisualPreset> = {
  'step-1-circle': {
    id: 'step-1-circle',
    aspectRatioClass: 'aspect-[3/4]',
    aspectLabel: 'Poster Verticale 3:4',
    shapeType: 'circle',
    initialPos: { x: 36, y: 63 },
  },
  'step-2-triangle': {
    id: 'step-2-triangle',
    aspectRatioClass: 'aspect-[4/3]',
    aspectLabel: 'Cartolina Orizzontale 4:3',
    shapeType: 'triangle',
    initialPos: { x: 63, y: 59 },
  },
  'step-3-typography': {
    id: 'step-3-typography',
    aspectRatioClass: 'aspect-[3/4]',
    aspectLabel: 'Manifesto Editoriale 3:4',
    shapeType: 'typography',
    initialPos: { x: 40, y: 61 },
  },
};

export function clampPercent(value: number, min = 12, max = 88): number {
  return Math.min(max, Math.max(min, Math.round(value * 10) / 10));
}

export function evaluateOpticalPlacement(
  studentPos: PointPercent,
  step: ExerciseStepConfig,
  passingScore: number
): OpticalEvaluationResult {
  const geometricCenter: PointPercent = { x: 50, y: 50 };
  const idealOpticalCenter: PointPercent = {
    x: step.targetXPercent,
    y: step.targetYPercent,
  };

  const dxFromOptical = Math.round((studentPos.x - idealOpticalCenter.x) * 10) / 10;
  const dyFromOptical = Math.round((studentPos.y - idealOpticalCenter.y) * 10) / 10;
  const dyFromGeometric = Math.round((studentPos.y - geometricCenter.y) * 10) / 10;

  // Leggera enfasi sull'allineamento dell'asse centrale X e sullo scarto ottico Y
  const weightedDistance = Math.hypot(dxFromOptical * 1.15, dyFromOptical);
  const radialErrorPercent = Math.round(Math.hypot(dxFromOptical, dyFromOptical) * 10) / 10;
  const tol = Math.max(1.2, step.tolerancePercent);

  let rawScore: number;
  if (weightedDistance <= 0.6) {
    rawScore = 100;
  } else if (weightedDistance <= tol) {
    const ratio = (weightedDistance - 0.6) / Math.max(0.2, tol - 0.6);
    rawScore = 100 - ratio * 10;
  } else {
    rawScore = Math.max(0, 90 - (weightedDistance - tol) * 4.4);
  }

  const score = Math.round(rawScore);
  const passed = score >= passingScore;
  const stars: 1 | 2 | 3 = score >= 88 ? 3 : score >= passingScore ? 2 : 1;

  let diagnosis: OpticalDiagnosis;
  if (score >= 88) {
    diagnosis = 'balanced';
  } else if (Math.abs(dxFromOptical) > 3.8 && Math.abs(dxFromOptical) >= Math.abs(dyFromOptical)) {
    diagnosis = 'off-axis';
  } else if (dyFromOptical > tol * 0.75) {
    diagnosis = 'too-low';
  } else if (dyFromOptical < -tol * 0.75) {
    diagnosis = 'too-high';
  } else {
    diagnosis = 'slightly-off';
  }

  const opticalLift = Math.round((50 - idealOpticalCenter.y) * 10) / 10;
  let headline = '';
  let whatWorks = '';
  let whatToImprove = '';

  switch (diagnosis) {
    case 'balanced':
      headline = 'Equilibrio ottico centrato';
      whatWorks =
        `Hai compensato con precisione la gravità visiva posizionando l'elemento ${Math.abs(dyFromGeometric).toFixed(1)}% sopra il centro geometrico, allineandoti all'asse di simmetria.`;
      whatToImprove =
        radialErrorPercent <= 0.8
          ? 'Calibrazione da studio professionale: lo scarto rispetto al centro ottico ideale è trascurabile.'
          : `Puoi rifinire di appena ${radialErrorPercent.toFixed(1)}% lo scarto residuo usando le frecce della tastiera.`;
      break;

    case 'too-low':
      headline = studentPos.y >= 49 && studentPos.y <= 51.5
        ? 'Trappola del centro matematico ("effetto caduta")'
        : 'Posizione troppo bassa: effetto caduta';
      whatWorks =
        Math.abs(dxFromOptical) <= 2.5
          ? "L'allineamento sull'asse verticale è pulito e mantiene la simmetria laterale del formato."
          : 'La lettura generale del formato è chiara, ma la massa visiva scivola verso il margine inferiore.';
      whatToImprove =
        studentPos.y >= 48.5 && studentPos.y <= 51.5
          ? `Ti sei fermato vicino al 50% matematico: l'occhio percepisce l'elemento come leggermente caduto verso il basso. Solleva il baricentro di circa ${Math.abs(dyFromOptical).toFixed(1)}% (target ottico: -${opticalLift}% rispetto al centro geometrico).`
          : `Il peso visivo gravita eccessivamente in basso (${dyFromOptical > 0 ? '+' : ''}${dyFromOptical.toFixed(1)}% rispetto all'ottico). Riduci lo spazio superiore per alleggerire la caduta.`;
      break;

    case 'too-high':
      headline = 'Compensazione eccessiva verso l’alto';
      whatWorks =
        Math.abs(dxFromOptical) <= 2.5
          ? "Hai intuito la necessità di alzare l'elemento oltre il centro geometrico e hai rispettato l'asse centrale."
          : 'Buona intuizione sul sollevamento ottico, che evita l’effetto di schiacciamento inferiore.';
      whatToImprove =
        `Hai spinto la compensazione troppo in alto (${Math.abs(dyFromOptical).toFixed(1)}% oltre il centro ottico ideale): l'elemento inizia a sembrare sospeso o attratto dal margine superiore. Abbassalo leggermente verso Y ${idealOpticalCenter.y.toFixed(1)}%.`;
      break;

    case 'off-axis':
      headline = 'Asse orizzontale sbilanciato';
      whatWorks =
        Math.abs(dyFromOptical) <= tol
          ? "L'altezza verticale è ben calibrata rispetto alla percezione ottica del formato."
          : 'La scala del soggetto sul supporto funziona bene rispetto ai margini bianchi.';
      whatToImprove =
        `L'elemento risulta spostato di ${Math.abs(dxFromOptical).toFixed(1)}% ${dxFromOptical > 0 ? 'a destra' : 'a sinistra'} rispetto all'asse di equilibrio (X ${idealOpticalCenter.x.toFixed(1)}%). Riporta il baricentro orizzontale al centro prima di rifinire l'altezza.`;
      break;

    case 'slightly-off':
      headline = 'Buon equilibrio, margine di rifinitura';
      whatWorks =
        'La composizione evita la trappola del centro geometrico e mantiene una buona tensione con i quattro margini del formato.';
      whatToImprove =
        `Resta un lieve scarto di ${radialErrorPercent.toFixed(1)}% rispetto al centro ottico ideale (X ${idealOpticalCenter.x.toFixed(1)}%, Y ${idealOpticalCenter.y.toFixed(1)}%). Sposta l'elemento leggermente ${dyFromOptical > 0 ? 'più in alto' : 'più in basso'} per un bilanciamento impeccabile.`;
      break;
  }

  return {
    stepId: step.id,
    studentPos,
    geometricCenter,
    idealOpticalCenter,
    dxFromOptical,
    dyFromOptical,
    dyFromGeometric,
    radialErrorPercent,
    score,
    passed,
    stars,
    diagnosis,
    headline,
    whatWorks,
    whatToImprove,
  };
}

export function computeLevelSummaryScore(
  evaluations: Record<string, OpticalEvaluationResult>,
  steps: ExerciseStepConfig[],
  passingScore: number
): { averageScore: number; passed: boolean; completedSteps: number } {
  const results = steps
    .map((s) => evaluations[s.id])
    .filter((r): r is OpticalEvaluationResult => Boolean(r));
  if (results.length === 0) {
    return { averageScore: 0, passed: false, completedSteps: 0 };
  }
  const averageScore = Math.round(
    results.reduce((sum, item) => sum + item.score, 0) / results.length
  );
  return {
    averageScore,
    passed: results.length === steps.length && averageScore >= passingScore,
    completedSteps: results.length,
  };
}
