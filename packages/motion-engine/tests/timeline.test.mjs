import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createMotionEngine,
  createSeededRandom,
  MASTER_DURATION,
  MASTER_FPS,
  MASTER_TOTAL_FRAMES,
} from '../dist/index.js';

describe('@steel/motion-engine deterministic timeline', () => {
  const engine = createMotionEngine();

  it('exposes exact master timing metadata (23.267s, 30fps, 698 frames)', () => {
    assert.equal(engine.fps, MASTER_FPS);
    assert.equal(engine.totalFrames, MASTER_TOTAL_FRAMES);
    assert.ok(Math.abs(engine.duration - MASTER_DURATION) < 1e-6);
    assert.equal(engine.scenes.length, 9);
  });

  it('round-trips progress <-> time monotonically across all 9 scenes', () => {
    const samples = [0, 0.05, 0.115, 0.2, 0.235, 0.345, 0.44, 0.52, 0.65, 0.69, 0.785, 0.855, 0.955, 1];
    let prevTime = -1;
    for (const p of samples) {
      const t = engine.progressToTime(p);
      assert.ok(t >= prevTime, `Expected monotonic time at progress ${p}`);
      prevTime = t;
      const backP = engine.timeToProgress(t);
      assert.ok(Math.abs(backP - p) < 1e-5, `Round-trip mismatch at progress ${p}: got ${backP}`);
    }
  });

  it('resolves exact scene boundaries S01..S09', () => {
    assert.equal(engine.evaluateAtProgress(0.0).activeScene, 'S01');
    assert.equal(engine.evaluateAtProgress(0.15).activeScene, 'S02');
    assert.equal(engine.evaluateAtProgress(0.28).activeScene, 'S03');
    assert.equal(engine.evaluateAtProgress(0.4).activeScene, 'S04');
    assert.equal(engine.evaluateAtProgress(0.48).activeScene, 'S05');
    assert.equal(engine.evaluateAtProgress(0.6).activeScene, 'S06');
    assert.equal(engine.evaluateAtProgress(0.78).activeScene, 'S07');
    assert.equal(engine.evaluateAtProgress(0.9).activeScene, 'S08');
    assert.equal(engine.evaluateAtProgress(1.0).activeScene, 'S09');
    assert.equal(engine.evaluateAtProgress(1.0).frame, 698);
  });

  it('evaluates S03 KPIs, S06 DÍA 079->640 milestones, and S07 Nivel 09 stages deterministically', () => {
    const s03End = engine.evaluateAtProgress(0.34);
    assert.equal(s03End.telemetry.kpis.cranes, 17);
    assert.equal(s03End.telemetry.kpis.homes, 237);
    assert.equal(s03End.telemetry.kpis.incidents, 0);

    const s06Start = engine.evaluateAtProgress(0.52);
    assert.equal(s06Start.telemetry.currentDay, 79);
    assert.equal(s06Start.telemetry.milestones[0].completed, true); // día 50
    assert.equal(s06Start.telemetry.milestones[1].completed, false); // día 560

    const s06End = engine.evaluateAtProgress(0.69);
    assert.equal(s06End.telemetry.currentDay, 640);
    assert.ok(s06End.telemetry.milestones.every((m) => m.completed));

    const s07Extracted = engine.evaluateAtProgress(0.84);
    assert.equal(s07Extracted.navPolarity, 'dark');
    assert.ok(s07Extracted.skyPhase.nightWeight > 0.9);
    assert.equal(s07Extracted.telemetry.floorplan.extracted, 1);
    assert.equal(s07Extracted.telemetry.floorplan.week, 14);
    assert.equal(s07Extracted.telemetry.floorplan.suelosActive, true);
    assert.equal(s07Extracted.telemetry.floorplan.tabiqueriaActive, true);
    assert.equal(s07Extracted.telemetry.floorplan.mobiliarioActive, true);
  });

  it('switches CTA variant to steel in S08-S09 and shows mini-logo after 0.08', () => {
    assert.equal(engine.evaluateAtProgress(0.05).showMiniLogo, false);
    assert.equal(engine.evaluateAtProgress(0.09).showMiniLogo, true);
    assert.equal(engine.evaluateAtProgress(0.5).ctaVariant, 'red');
    assert.equal(engine.evaluateAtProgress(0.86).ctaVariant, 'steel');
    assert.equal(engine.evaluateAtProgress(0.99).ctaVariant, 'steel');
  });

  it('produces identical sequences from seeded PRNG', () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    for (let i = 0; i < 10; i++) {
      assert.equal(a(), b());
    }
  });
});
