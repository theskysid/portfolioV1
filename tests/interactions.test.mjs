import test from 'node:test';
import assert from 'node:assert/strict';
import { flows, flowReducer, initialFlowState } from '../src/lib/systemFlow.js';
import { clampPosition } from '../src/lib/floatingPosition.js';

for (const mode of Object.keys(flows)) {
  test(`${mode} visits every stage and completes exactly once`, () => {
    let state = flowReducer(initialFlowState, { type: 'mode', mode });
    state = flowReducer(state, { type: 'start' });
    const visited = [];
    while (state.phase === 'running') {
      visited.push(flows[mode].steps[state.step].label);
      state = flowReducer(state, { type: 'advance', runId: state.runId });
    }
    assert.deepEqual(visited, flows[mode].steps.map(step => step.label));
    assert.equal(state.phase, 'complete');
    assert.equal(flowReducer(state, { type: 'advance', runId: state.runId }), state);
  });
}

test('switching modes invalidates any pending events from the old request', () => {
  const request = flowReducer(initialFlowState, { type: 'start' });
  const switched = flowReducer(request, { type: 'mode', mode: 'message' });
  const message = flowReducer(switched, { type: 'start' });
  assert.equal(flowReducer(message, { type: 'advance', runId: request.runId }), message);
  assert.equal(message.step, 0);
  assert.equal(message.mode, 'message');
});

test('rapid send presses cannot start overlapping runs; replay gets a fresh ID', () => {
  const running = flowReducer(initialFlowState, { type: 'start' });
  assert.equal(flowReducer(running, { type: 'start' }), running);
  const completed = flowReducer(running, { type: 'finish' });
  const replay = flowReducer(completed, { type: 'start' });
  assert.equal(replay.runId, completed.runId + 1);
  assert.equal(replay.step, 0);
});

test('reduced motion gives the complete result without timers or skipped content', () => {
  const state = flowReducer(initialFlowState, { type: 'start', instant: true });
  assert.equal(state.phase, 'complete');
  assert.equal(state.step, flows.request.steps.length - 1);
  const running = flowReducer(initialFlowState, { type: 'start' });
  assert.equal(flowReducer(running, { type: 'finish' }).phase, 'complete');
});

test('invalid flow selections leave the current request unchanged', () => {
  assert.equal(flowReducer(initialFlowState, { type: 'mode', mode: 'unknown' }), initialFlowState);
});

test('dragging the player toward any edge keeps its controls in the viewport', () => {
  const size = { width: 322, height: 230 };
  const viewport = { width: 1440, height: 900 };
  for (const position of [{ x: -800, y: -800 }, { x: 2000, y: 2000 }, { x: 300, y: 200 }]) {
    const result = clampPosition(position, size, viewport);
    assert.ok(result.x >= 12 && result.y >= 12);
    assert.ok(result.x + size.width <= viewport.width - 12);
    assert.ok(result.y + size.height <= viewport.height - 12);
  }
});

test('expanding or resizing a moved player brings the whole card back into view', () => {
  const position = { x: 1050, y: 700 };
  assert.deepEqual(clampPosition(position, { width: 322, height: 240 }, { width: 1440, height: 900 }), { x: 1050, y: 648 });
  assert.deepEqual(clampPosition(position, { width: 292, height: 240 }, { width: 320, height: 640 }), { x: 16, y: 388 });
});

test('an unusually short viewport still keeps the player handle accessible', () => {
  assert.deepEqual(clampPosition({ x: 100, y: 200 }, { width: 292, height: 240 }, { width: 320, height: 200 }), { x: 16, y: 12 });
});
