import type { SceneId } from '@steel/motion-engine';

export type QualityTier = 'high' | 'medium' | 'low';

export interface SceneInitOptions {
  readonly width: number;
  readonly height: number;
  readonly dpr?: number;
  readonly quality?: QualityTier;
  readonly antialias?: boolean;
  readonly preserveDrawingBuffer?: boolean;
  readonly reducedMotion?: boolean;
}

export type RoomAnchorId = 'salon' | 'dormitorio' | 'cocina' | 'terraza';

export interface ProjectedAnchor {
  readonly id: RoomAnchorId;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly visible: boolean;
  readonly opacity: number;
}

export interface SceneStats {
  readonly drawCalls: number;
  readonly triangles: number;
  readonly activeScene: SceneId;
  readonly quality: QualityTier;
}

/**
 * Shared deterministic 3D SceneController contract consumed by both
 * Angular 21 (apps/web) and HyperFrames (hyperframes/).
 */
export interface SceneController {
  initialize(canvas: HTMLCanvasElement, options: SceneInitOptions): Promise<void>;
  seek(time: number): void;
  resize(width: number, height: number, dpr?: number): void;
  render(): void;
  dispose(): void;

  getProjectedAnchors(): readonly ProjectedAnchor[];
  setPointerParallax(nx: number, ny: number): void;
  getStats(): SceneStats;
}
