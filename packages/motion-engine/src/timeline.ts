import {
  ANCHOR_PROGRESS,
  MASTER_DURATION,
  MASTER_FPS,
  MASTER_TOTAL_FRAMES,
  MINI_LOGO_THRESHOLD,
  SCENE_RANGES,
} from './constants.js';
import { clamp, inverseLerp, lerp } from './easing.js';
import {
  evaluateCtaVariant,
  evaluateNavPolarity,
  evaluateSkyPhase,
  evaluateTelemetry,
} from './telemetry.js';
import type { AnchorName, MotionEngine, SceneId, SceneRange, ScrollState } from './types.js';

function findRangeByProgress(progress: number): SceneRange {
  const p = clamp(progress);
  for (let i = 0; i < SCENE_RANGES.length; i++) {
    const range = SCENE_RANGES[i];
    if (p < range.endProgress || i === SCENE_RANGES.length - 1) {
      return range;
    }
  }
  return SCENE_RANGES[SCENE_RANGES.length - 1];
}

function findRangeByTime(time: number): SceneRange {
  const t = clamp(time, 0, MASTER_DURATION);
  for (let i = 0; i < SCENE_RANGES.length; i++) {
    const range = SCENE_RANGES[i];
    if (t < range.endTime || i === SCENE_RANGES.length - 1) {
      return range;
    }
  }
  return SCENE_RANGES[SCENE_RANGES.length - 1];
}

export function createMotionEngine(): MotionEngine {
  const progressToTime = (progress: number): number => {
    const p = clamp(progress);
    const range = findRangeByProgress(p);
    const localT = inverseLerp(range.startProgress, range.endProgress, p);
    return lerp(range.startTime, range.endTime, localT);
  };

  const timeToProgress = (time: number): number => {
    const t = clamp(time, 0, MASTER_DURATION);
    const range = findRangeByTime(t);
    const localT = inverseLerp(range.startTime, range.endTime, t);
    return lerp(range.startProgress, range.endProgress, localT);
  };

  const evaluateAtProgress = (rawProgress: number): ScrollState => {
    const progress = clamp(rawProgress);
    const range = findRangeByProgress(progress);
    const sceneProgress = inverseLerp(range.startProgress, range.endProgress, progress);
    const time = lerp(range.startTime, range.endTime, sceneProgress);
    const frame = Math.min(MASTER_TOTAL_FRAMES, Math.max(0, Math.round(time * MASTER_FPS)));
    const skyPhase = evaluateSkyPhase(progress);

    return {
      progress,
      time,
      frame,
      activeScene: range.id,
      sceneProgress,
      navPolarity: evaluateNavPolarity(progress, skyPhase),
      ctaVariant: evaluateCtaVariant(progress),
      showMiniLogo: progress > MINI_LOGO_THRESHOLD,
      skyPhase,
      telemetry: evaluateTelemetry(progress),
    };
  };

  const evaluateAtTime = (rawTime: number): ScrollState => {
    const time = clamp(rawTime, 0, MASTER_DURATION);
    const progress = timeToProgress(time);
    const state = evaluateAtProgress(progress);
    const frame = Math.min(MASTER_TOTAL_FRAMES, Math.max(0, Math.round(time * MASTER_FPS)));
    return {
      ...state,
      time,
      frame,
    };
  };

  const getSceneProgress = (progress: number, sceneId: SceneId): number => {
    const range = SCENE_RANGES.find((r) => r.id === sceneId);
    if (!range) {
      return 0;
    }
    return inverseLerp(range.startProgress, range.endProgress, clamp(progress));
  };

  const getAnchorProgress = (anchor: AnchorName): number => ANCHOR_PROGRESS[anchor];

  return {
    duration: MASTER_DURATION,
    fps: MASTER_FPS,
    totalFrames: MASTER_TOTAL_FRAMES,
    scenes: SCENE_RANGES,
    progressToTime,
    timeToProgress,
    evaluateAtTime,
    evaluateAtProgress,
    getSceneProgress,
    getAnchorProgress,
  };
}

export const defaultMotionEngine: MotionEngine = createMotionEngine();
