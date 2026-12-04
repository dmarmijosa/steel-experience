import type { SceneController } from '@steel/scene-engine';

interface SceneEngineModuleShape {
  readonly createSteelSceneController?: () => SceneController;
}

/**
 * Dynamically resolves `createSteelSceneController` from `@steel/scene-engine`.
 * Returns `null` gracefully if the WebGL engine is not yet bundled or unavailable,
 * allowing `apps/web` to compile and render its fallback experience cleanly.
 */
export async function createSceneController(): Promise<SceneController | null> {
  try {
    const mod = (await import('@steel/scene-engine')) as SceneEngineModuleShape;
    if (typeof mod.createSteelSceneController === 'function') {
      return mod.createSteelSceneController();
    }
    return null;
  } catch {
    return null;
  }
}
