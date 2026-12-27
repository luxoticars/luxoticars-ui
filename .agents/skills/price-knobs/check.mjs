import { readFileSync } from 'node:fs';
import {
  OPEN_END,
  calculateBoundaries,
  initialKnobs,
  restrictKnob,
} from '../../../src/utils/price-range.js';

/*
  The model below copies these lines of src/marko/lx-price-distribution-graph/index.marko
  (knobsOf: start and live drag, reportOf: reportRange, the move loop: move and the
  sliders' handlers). The guard fails when any of them is no longer in the tag, so the
  model cannot keep passing on code that changed. The model evaluates the baseKey line.
*/
const PINNED_BASE_KEY_LINE = 'const/baseKey=`${minValue}|${maxValue}|${boundaries.join(",")}`';
const PINNED_LINES = [
  'const/boundaries=calculateBoundaries(buckets)',
  'const/lastIdx=boundaries.length - 1',
  'const/start=initialKnobs(boundaries, minValue, maxValue)',
  'const/startMin=restrictKnob("min", start.minIdx, start.minIdx, start.maxIdx, lastIdx)',
  'const/startMax=restrictKnob("max", start.maxIdx, startMin, start.maxIdx, lastIdx)',
  PINNED_BASE_KEY_LINE,
  'const/live=(drag && drag.base === baseKey ? drag : null)',
  'const/minIdx=live?.minIdx ?? startMin',
  'const/maxIdx=live?.maxIdx ?? startMax',
  'const/minTouched=live?.minTouched ?? false',
  'const/maxTouched=live?.maxTouched ?? false',
  'const/minBoundary=boundaries[minIdx]',
  'const/maxBoundary=boundaries[maxIdx]',
  'const/reportRange=() => {',
  'if (!live) return',
  'const openEnd = maxBoundary === OPEN_END ? undefined : maxBoundary',
  'onChange?.({ min: minTouched ? minBoundary : (minValue || minBoundary), max: maxTouched ? openEnd : (maxValue || openEnd) })',
  'const idx = restrictKnob(type, raw, minIdx, maxIdx, lastIdx)',
  'if (idx === (type === "min" ? minIdx : maxIdx)) return drag',
  'base: baseKey,',
  'minIdx: type === "min" ? idx : minIdx,',
  'maxIdx: type === "max" ? idx : maxIdx,',
  'minTouched: minTouched || type === "min",',
  'maxTouched: maxTouched || type === "max",',
  ',min=0',
  ',max=lastIdx',
  ',valueChange(value) { drag = move(drag, baseKey, "min", Number(value), minIdx, maxIdx, lastIdx, minTouched, maxTouched) }',
  ',valueChange(value) { drag = move(drag, baseKey, "max", Number(value), minIdx, maxIdx, lastIdx, minTouched, maxTouched) }',
  ',onChange=reportRange',
];

const tagLines = new Set(
  readFileSync(new URL('../../../src/marko/lx-price-distribution-graph/index.marko', import.meta.url), 'utf8')
    .split('\n')
    .map((line) => line.trim()),
);
const missing = PINNED_LINES.filter((line) => !tagLines.has(line));
if (missing.length) {
  throw new Error(
    `The tag no longer has these lines the model copies:\n  ${missing.join('\n  ')}\n` +
      'Update the model (knobsOf, reportOf, the move loop) and PINNED_LINES in .agents/skills/price-knobs/check.mjs to match the tag, rerun the check and update its expected output.',
  );
}
const baseKey = new Function(
  'minValue',
  'maxValue',
  'boundaries',
  `return ${PINNED_BASE_KEY_LINE.slice(PINNED_BASE_KEY_LINE.indexOf('=') + 1)};`,
);

// Every strictly increasing set of 2 to 5 edges from 0..40 in steps of 10 plus
// the open end makes a bucket set of 1 to 4 buckets. Add the empty histogram.
const BOUNDARY_VALUES = [0, 10, 20, 30, 40, OPEN_END];
const bucketSets = [];
for (let mask = 0; mask < 1 << BOUNDARY_VALUES.length; mask++) {
  let count = 0;
  for (let bit = 0; bit < BOUNDARY_VALUES.length; bit++) if (mask & (1 << bit)) count++;
  if (count < 2 || count > 5) continue;
  const edges = BOUNDARY_VALUES.filter((_, bit) => mask & (1 << bit));
  bucketSets.push(
    edges.slice(0, -1).map((min, i) => {
      const max = edges[i + 1];
      return max === OPEN_END ? { min, count: 1 } : { min, max, count: 1 };
    }),
  );
}
bucketSets.push([]);

const buckets = bucketSets.map((priceRanges) => {
  const boundaries = calculateBoundaries(priceRanges);
  return {
    priceRanges,
    boundaries,
    lastBucket: priceRanges[priceRanges.length - 1],
    lastIdx: boundaries.length - 1,
  };
});

// Parent props cover every value from 0 to 45 and an omitted prop.
const PARENT_VALUES = [undefined, ...Array.from({ length: 46 }, (_, value) => value)];
const parentIndex = new Map(PARENT_VALUES.map((value, index) => [value, index]));
const parentValue = (value) => {
  if (!parentIndex.has(value)) throw new Error(`report produced a value outside the model domain: ${value}`);
  return parentIndex.get(value);
};

const DRAG_SLOTS = 1 + 5 * 5 * 4; // none, plus minIdx × maxIdx × touched flags
const N = PARENT_VALUES.length;
const B = buckets.length;
const MAX_STATES = B * N * N * DRAG_SLOTS;

const encode = (bucket, min, max, dragCode) =>
  (((bucket * N + min) * N + max) * DRAG_SLOTS) + dragCode;
const decode = (state) => {
  const dragCode = state % DRAG_SLOTS;
  const rest = Math.floor(state / DRAG_SLOTS);
  const max = rest % N;
  const restMax = Math.floor(rest / N);
  const min = restMax % N;
  const bucket = Math.floor(restMax / N);
  return { bucket, min, max, dragCode };
};
const encodeDrag = (minIdx, maxIdx, touched) =>
  1 + (((minIdx * 5 + maxIdx) * 4) + touched);
const decodeDrag = (dragCode) => {
  const value = dragCode - 1;
  const touched = value % 4;
  const pair = Math.floor(value / 4);
  return { minIdx: Math.floor(pair / 5), maxIdx: pair % 5, touched };
};

function knobsOf(state) {
  const { bucket, min, max, dragCode } = decode(state);
  const { boundaries, lastIdx } = buckets[bucket];
  if (dragCode) {
    const { minIdx, maxIdx, touched } = decodeDrag(dragCode);
    return { minIdx, maxIdx, minTouched: !!(touched & 1), maxTouched: !!(touched & 2) };
  }
  const start = initialKnobs(boundaries, PARENT_VALUES[min], PARENT_VALUES[max]);
  const startMin = restrictKnob('min', start.minIdx, start.minIdx, start.maxIdx, lastIdx);
  const startMax = restrictKnob('max', start.maxIdx, startMin, start.maxIdx, lastIdx);
  return { minIdx: startMin, maxIdx: startMax, minTouched: false, maxTouched: false };
}

function reportOf(state, knobs = knobsOf(state)) {
  const { bucket, min, max } = decode(state);
  const { boundaries } = buckets[bucket];
  const minBoundary = boundaries[knobs.minIdx];
  const maxBoundary = boundaries[knobs.maxIdx];
  const openEnd = maxBoundary === OPEN_END ? undefined : maxBoundary;
  return {
    min: knobs.minTouched ? minBoundary : (PARENT_VALUES[min] || minBoundary),
    max: knobs.maxTouched ? openEnd : (PARENT_VALUES[max] || openEnd),
  };
}

function knobOrderError(state) {
  const { bucket, dragCode } = decode(state);
  const { lastIdx, priceRanges } = buckets[bucket];
  if (priceRanges.length === 0) return null;
  const { minIdx, maxIdx } = knobsOf(state);
  if (dragCode && (minIdx > 4 || maxIdx > 4)) return `drag indexes out of range: ${minIdx}, ${maxIdx}`;
  if (!(minIdx >= 0 && minIdx < maxIdx && maxIdx <= lastIdx)) {
    return `knobs out of order: minIdx=${minIdx}, maxIdx=${maxIdx}, lastIdx=${lastIdx}`;
  }
  return null;
}

const formatEdge = (edge) => (edge === OPEN_END ? 'open' : String(edge));
const edgesText = (bucket) => `[${buckets[bucket].boundaries.map(formatEdge).join(', ')}]`;
const parentText = (min, max) => {
  const parts = [];
  if (PARENT_VALUES[min] !== undefined) parts.push(`minValue ${PARENT_VALUES[min]}`);
  if (PARENT_VALUES[max] !== undefined) parts.push(`maxValue ${PARENT_VALUES[max]}`);
  return parts.length ? parts.join(', ') : 'no minValue or maxValue';
};
const rangeText = (range) => `{ min: ${range.min}, max: ${range.max === undefined ? 'undefined' : range.max} }`;

const parents = new Uint32Array(MAX_STATES);
let queue = new Int32Array(1 << 20);
let tail = 0;
function push(state) {
  if (tail === queue.length) {
    const grown = new Int32Array(Math.min(MAX_STATES, queue.length * 2));
    grown.set(queue);
    queue = grown;
  }
  queue[tail++] = state;
}
function record(parent, action, state) {
  if (parents[state] !== 0) return false;
  parents[state] = parent < 0 ? 127 : (((parent + 1) << 7) | action);
  push(state);
  return true;
}

for (let bucket = 0; bucket < B; bucket++) {
  for (let min = 0; min < N; min++) {
    for (let max = 0; max < N; max++) {
      const low = PARENT_VALUES[min];
      const high = PARENT_VALUES[max];
      // An inverted starting range is the parent's bug, not the graph's.
      if (low !== undefined && high !== undefined && low > high) continue;
      record(-1, 0, encode(bucket, min, max, 0));
    }
  }
}

function statePath(state) {
  const path = [];
  let current = state;
  while (current !== -1) {
    path.push(current);
    const parentPlus = parents[current] >>> 7;
    current = parentPlus === 0 ? -1 : parentPlus - 1;
  }
  return path.reverse();
}

function describeAction(previous, next) {
  const action = parents[next] & 127;
  const a = decode(previous);
  const b = decode(next);
  if (action >= 1 && action <= 10) {
    const side = action - 1 < 5 ? 'min' : 'max';
    const index = (action - 1) % 5;
    const knobs = knobsOf(next);
    const edge = buckets[b.bucket].boundaries[side === 'min' ? knobs.minIdx : knobs.maxIdx];
    return `move ${side} knob to ${formatEdge(edge)} (raw ${index})`;
  }
  if (action === 68) {
    return `parent echoes the report -> ${parentText(b.min, b.max)}`;
  }
  if (action >= 11 && action <= 67) {
    return `parent swaps buckets to edges ${edgesText(b.bucket)}`;
  }
  return `action ${action} from ${a.bucket} to ${b.bucket}`;
}

function fail(property, pathStates, action = null, extra = '') {
  const steps = [];
  const root = decode(pathStates[0]);
  steps.push(`0. start edges ${edgesText(root.bucket)} with ${parentText(root.min, root.max)}`);
  let previous = pathStates[0];
  for (let i = 1; i < pathStates.length; i++) {
    const next = pathStates[i];
    steps.push(`${i}. ${describeAction(previous, next)}${i === pathStates.length - 1 ? extra : ''}`);
    previous = next;
  }
  if (action !== null) {
    steps.push(`${pathStates.length}. ${action}${extra}`);
  }
  console.error(`${property} failed after ${steps.length - 1} action(s):`);
  for (const step of steps) console.error(`  ${step}`);
  process.exit(1);
}

const noSwap = process.argv.includes('--no-swap');
let statesChecked = 0;
let moveReports = 0;

for (let head = 0; head < tail; head++) {
  const state = queue[head];
  const { bucket, min, max, dragCode } = decode(state);
  const { boundaries, lastIdx, priceRanges } = buckets[bucket];
  const knobs = knobsOf(state);

  const orderError = knobOrderError(state);
  if (orderError) fail('knob-order property', statePath(state), null, `\n     ${orderError}`);

  // An arrow key or drag sets the range input to raw, which fires valueChange (move) whenever raw
  // differs from the knob; for an arrow key Chromium then fires change (reportRange) on the
  // re-rendered state, even when move snapped the knob back to where it was.
  for (const side of ['min', 'max']) {
    const currentIdx = side === 'min' ? knobs.minIdx : knobs.maxIdx;
    for (let raw = 0; raw <= lastIdx; raw++) {
      if (raw === currentIdx) continue;
      const idx = restrictKnob(side, raw, knobs.minIdx, knobs.maxIdx, lastIdx);
      if (idx === currentIdx) {
        // move returns the drag unchanged; reportRange reports only while a drag is live.
        if (!dragCode) continue;
        const report = reportOf(state, knobs);
        moveReports++;
        if (report.max !== undefined && report.min > report.max) {
          fail('range-order property', statePath(state), `push ${side} knob against the other (raw ${raw}), it snaps back; onChange ${rangeText(report)}`);
        }
        continue;
      }
      const nextKnobs = side === 'min'
        ? { ...knobs, minIdx: idx, minTouched: true }
        : { ...knobs, maxIdx: idx, maxTouched: true };
      const next = encode(
        bucket,
        min,
        max,
        encodeDrag(nextKnobs.minIdx, nextKnobs.maxIdx, (nextKnobs.minTouched ? 1 : 0) | (nextKnobs.maxTouched ? 2 : 0)),
      );
      const action = 1 + (side === 'max' ? 5 : 0) + raw;
      const report = reportOf(next, nextKnobs);
      moveReports++;
      if (report.max !== undefined && report.min > report.max) {
        const path = statePath(state);
        const actionDescription =
          `move ${side} knob to ${formatEdge(boundaries[side === 'min' ? nextKnobs.minIdx : nextKnobs.maxIdx])} (raw ${raw}); ` +
          `onChange ${rangeText(report)}`;
        fail('range-order property', path, actionDescription);
      }
      record(state, action, next);
    }
  }

  // The parent may echo the current report into minValue / maxValue.
  const report = reportOf(state, knobs);
  const echoMin = parentValue(report.min);
  const echoMax = parentValue(report.max);
  if (echoMin !== min || echoMax !== max) {
    const keyBefore = baseKey(PARENT_VALUES[min], PARENT_VALUES[max], boundaries);
    const keyAfter = baseKey(report.min, report.max, boundaries);
    const echoDrag = dragCode && keyBefore === keyAfter ? dragCode : 0;
    record(state, 68, encode(bucket, echoMin, echoMax, echoDrag));
  }

  // A swap keeps a live drag only while the pinned baseKey still matches.
  if (!noSwap && dragCode) {
    const keyBefore = baseKey(PARENT_VALUES[min], PARENT_VALUES[max], boundaries);
    for (let other = 0; other < B; other++) {
      if (other === bucket) continue;
      const otherBoundaries = buckets[other].boundaries;
      const keyAfter = baseKey(PARENT_VALUES[min], PARENT_VALUES[max], otherBoundaries);
      if (keyAfter !== keyBefore) continue;
      record(state, 11 + other, encode(other, min, max, dragCode));
    }
  }

  statesChecked++;
}

console.log(
  `${B} bucket sets (up to 4 buckets), ${N} values per parent side (omitted and 0-45): ` +
    `${statesChecked} states, ${moveReports} knob moves. Range order and knob order passed` +
    `${noSwap ? ' with swaps excluded' : ''}.`,
);
