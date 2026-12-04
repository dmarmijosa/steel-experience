import type { AnchorName, SceneRange } from './types.js';

export const MASTER_FPS = 30;
export const MASTER_TOTAL_FRAMES = 698;
export const MASTER_DURATION = MASTER_TOTAL_FRAMES / MASTER_FPS; // 23.2666666667s

export const MINI_LOGO_THRESHOLD = 0.08;

export const SCENE_RANGES: readonly SceneRange[] = [
  {
    id: 'S01',
    label: 'Hero & Tower Crane Rigging',
    startTime: 0.0,
    endTime: 2.25,
    startProgress: 0.0,
    endProgress: 0.115,
  },
  {
    id: 'S02',
    label: 'Crane Drop & Structural Steel Spec Band',
    startTime: 2.25,
    endTime: 4.5,
    startProgress: 0.115,
    endProgress: 0.235,
  },
  {
    id: 'S03',
    label: 'Fleet Profile, 3 Disciplines & KPIs',
    startTime: 4.5,
    endTime: 6.5,
    startProgress: 0.235,
    endProgress: 0.345,
  },
  {
    id: 'S04',
    label: 'Highway Chase & Rear-Door Portal',
    startTime: 6.5,
    endTime: 8.25,
    startProgress: 0.345,
    endProgress: 0.44,
  },
  {
    id: 'S05',
    label: 'Coastal Boulevard & Site Overview',
    startTime: 8.25,
    endTime: 9.75,
    startProgress: 0.44,
    endProgress: 0.52,
  },
  {
    id: 'S06',
    label: '15-Story Procedural Tower & Day-to-Night',
    startTime: 9.75,
    endTime: 13.0,
    startProgress: 0.52,
    endProgress: 0.69,
  },
  {
    id: 'S07',
    label: 'Night Inspection & Nivel 09 Cutaway',
    startTime: 13.0,
    endTime: 16.25,
    startProgress: 0.69,
    endProgress: 0.855,
  },
  {
    id: 'S08',
    label: 'Heavy Machinery Editorial (Trabajo Pesado)',
    startTime: 16.25,
    endTime: 19.266667,
    startProgress: 0.855,
    endProgress: 0.955,
  },
  {
    id: 'S09',
    label: 'Own Fleet Hero Outro (Flota Propia)',
    startTime: 19.266667,
    endTime: MASTER_DURATION,
    startProgress: 0.955,
    endProgress: 1.0,
  },
] as const;

export const ANCHOR_PROGRESS: Readonly<Record<AnchorName, number>> = {
  obras: 0.54,
  maquinaria: 0.885,
  planta: 0.785,
  contacto: 0.985,
  'nivel09-extract': 0.785,
};

export const TOWER_MILESTONES = [
  { id: 'cimentacion', label: 'Cimentación', targetDay: 50 },
  { id: 'estructura', label: 'Estructura', targetDay: 560 },
  { id: 'cerramientos', label: 'Cerramientos', targetDay: 620 },
  { id: 'entrega', label: 'Entrega de llaves', targetDay: 640 },
] as const;

export const KPI_TARGETS = {
  cranes: 17,
  homes: 237,
  incidents: 0,
} as const;
