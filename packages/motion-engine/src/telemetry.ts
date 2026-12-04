import { KPI_TARGETS, TOWER_MILESTONES } from './constants.js';
import { clamp, easeOutPower3, easeOutPower4, inverseLerp, lerp, smoothstep } from './easing.js';
import type { CtaVariant, SkyPhaseState, TelemetryState, ThemePolarity } from './types.js';

/**
 * Evaluates Day -> Golden Hour Dusk -> Midnight Blue sky weights across S06-S07.
 */
export function evaluateSkyPhase(progress: number): SkyPhaseState {
  // S01-S05 & early S06 (0.000 -> 0.625): pure overcast daylight
  // Late S06 (0.625 -> 0.690): golden hour sunset peak around 0.662
  // S07 (0.690 -> 0.855): deep blueprint midnight blue
  // S08-S09 (0.855 -> 1.000): returns to daylight studio
  if (progress >= 0.855) {
    return { dayWeight: 1, duskWeight: 0, nightWeight: 0 };
  }

  const duskIn = smoothstep(0.615, 0.658, progress);
  const nightIn = smoothstep(0.662, 0.702, progress);

  const nightWeight = clamp(nightIn);
  const duskWeight = clamp(duskIn * (1 - nightWeight));
  const dayWeight = clamp(1 - duskWeight - nightWeight);

  return { dayWeight, duskWeight, nightWeight };
}

/**
 * Determines top navigation text polarity (light background -> 'light', dark/night -> 'dark').
 */
export function evaluateNavPolarity(progress: number, sky: SkyPhaseState): ThemePolarity {
  // S04 portal interior peak or S07 night sky -> white nav text ('dark' polarity)
  if (sky.nightWeight >= 0.5) {
    return 'dark';
  }
  if (progress >= 0.405 && progress <= 0.445) {
    return 'dark';
  }
  return 'light';
}

/**
 * Top-right CTA button switches from Signal Red to Deep Steel in S08-S09 over light concrete photos.
 */
export function evaluateCtaVariant(progress: number): CtaVariant {
  return progress >= 0.855 ? 'steel' : 'red';
}

/**
 * Evaluates KPI counters (S03b), Tower Day 079->640 & milestones (S06),
 * and Nivel 09 extraction + Semana 10->14 stages (S07).
 */
export function evaluateTelemetry(progress: number): TelemetryState {
  // S03b KPI tick-up: progress 0.285 -> 0.335
  const kpiT = easeOutPower3(inverseLerp(0.285, 0.335, progress));
  const cranes = Math.round(lerp(0, KPI_TARGETS.cranes, kpiT));
  const homes = Math.round(lerp(0, KPI_TARGETS.homes, kpiT));

  // S06 Tower assembly: progress 0.520 -> 0.690 maps DÍA 079 -> 640
  const towerT = inverseLerp(0.52, 0.69, progress);
  const currentDay =
    progress < 0.52 ? 0 : Math.round(lerp(79, 640, clamp(towerT)));

  const milestones = TOWER_MILESTONES.map((m) => ({
    id: m.id,
    label: m.label,
    targetDay: m.targetDay,
    completed: currentDay >= m.targetDay,
  }));

  // S07 Nivel 09 extraction:
  // Pre-extraction highlight: 0.690 -> 0.740
  // Drawer extraction: 0.740 -> 0.785
  // Interior build-out (Semana 10 -> 14): 0.765 -> 0.845
  const extracted =
    progress >= 0.855 ? 0 : easeOutPower4(inverseLerp(0.74, 0.785, progress));
  const buildT = inverseLerp(0.765, 0.845, progress);
  const week = progress < 0.765 ? 10 : Math.min(14, Math.floor(lerp(10, 14.99, buildT)));

  return {
    currentDay,
    dayProgress: clamp(currentDay / 640),
    milestones,
    kpis: {
      cranes,
      homes,
      incidents: KPI_TARGETS.incidents,
    },
    floorplan: {
      extracted,
      week,
      suelosActive: buildT >= 0.05 && progress < 0.855,
      tabiqueriaActive: buildT >= 0.38 && progress < 0.855,
      mobiliarioActive: buildT >= 0.72 && progress < 0.855,
    },
  };
}
