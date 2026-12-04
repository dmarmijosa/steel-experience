export type SceneId =
  | 'S01' // 0.000 - 2.250s | scroll 0.000 - 0.115 | Hero & Tower Crane Rigging
  | 'S02' // 2.250 - 4.500s | scroll 0.115 - 0.235 | Crane Drop & Structural Steel Spec Band
  | 'S03' // 4.500 - 6.500s | scroll 0.235 - 0.345 | Fleet Profile, 3 Disciplines & KPIs
  | 'S04' // 6.500 - 8.250s | scroll 0.345 - 0.440 | Highway Chase & Rear-Door Portal
  | 'S05' // 8.250 - 9.750s | scroll 0.440 - 0.520 | Coastal Boulevard & Site Overview
  | 'S06' // 9.750 - 13.000s| scroll 0.520 - 0.690 | 15-Story Procedural Tower & Day-to-Night
  | 'S07' // 13.000 - 16.250s| scroll 0.690 - 0.855| Night Inspection & Nivel 09 Cutaway
  | 'S08' // 16.250 - 19.233s| scroll 0.855 - 0.955| Heavy Machinery Editorial ("Trabajo Pesado")
  | 'S09';// 19.267 - 23.267s| scroll 0.955 - 1.000| Own Fleet Hero Outro ("Flota Propia")

export interface SceneRange {
  readonly id: SceneId;
  readonly label: string;
  readonly startTime: number;
  readonly endTime: number;
  readonly startProgress: number;
  readonly endProgress: number;
}

export type ThemePolarity = 'light' | 'dark';
export type CtaVariant = 'red' | 'steel';
export type AnchorName = 'obras' | 'maquinaria' | 'planta' | 'contacto' | 'nivel09-extract';

export interface TowerMilestoneState {
  readonly id: 'cimentacion' | 'estructura' | 'cerramientos' | 'entrega';
  readonly label: string;
  readonly targetDay: number;
  readonly completed: boolean;
}

export interface FloorplanStageState {
  readonly extracted: number;       // 0..1 drawer slide-out
  readonly week: number;            // 10..14 integer
  readonly suelosActive: boolean;
  readonly tabiqueriaActive: boolean;
  readonly mobiliarioActive: boolean;
}

export interface TelemetryState {
  readonly currentDay: number;      // 0..640 (displayed 079..640 in S06)
  readonly dayProgress: number;     // 0..1
  readonly milestones: readonly TowerMilestoneState[];
  readonly kpis: {
    readonly cranes: number;        // 0..17
    readonly homes: number;         // 0..237
    readonly incidents: number;     // 0
  };
  readonly floorplan: FloorplanStageState;
}

export interface SkyPhaseState {
  readonly dayWeight: number;       // 0..1
  readonly duskWeight: number;      // 0..1
  readonly nightWeight: number;     // 0..1
}

export interface ScrollState {
  readonly progress: number;        // Clamped [0, 1]
  readonly time: number;            // Clamped [0, 23.266667]
  readonly frame: number;           // Math.round(time * 30), [0, 698]
  readonly activeScene: SceneId;
  readonly sceneProgress: number;   // Local [0, 1] inside activeScene
  readonly navPolarity: ThemePolarity;
  readonly ctaVariant: CtaVariant;
  readonly showMiniLogo: boolean;   // progress > 0.08
  readonly skyPhase: SkyPhaseState;
  readonly telemetry: TelemetryState;
}

export interface MotionEngine {
  readonly duration: number;
  readonly fps: number;
  readonly totalFrames: number;
  readonly scenes: readonly SceneRange[];

  progressToTime(progress: number): number;
  timeToProgress(time: number): number;
  evaluateAtTime(time: number): ScrollState;
  evaluateAtProgress(progress: number): ScrollState;
  getSceneProgress(progress: number, sceneId: SceneId): number;
  getAnchorProgress(anchor: AnchorName): number;
}
