import type {
  ArrowDirection,
  ComparePuzzle,
  DirectionPuzzle,
  LevelDef,
  LogicPuzzle,
  MathPuzzle,
  MemoryPuzzle,
  Puzzle,
  PuzzleKind,
  StroopColorItem,
  StroopPuzzle,
} from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const STROOP_COLORS: readonly StroopColorItem[] = [
  { id: 'red', name: 'أحمر', hex: '#FB7185', shape: 'diamond' },
  { id: 'blue', name: 'أزرق', hex: '#38BDF8', shape: 'circle' },
  { id: 'green', name: 'أخضر', hex: '#34D399', shape: 'triangle' },
  { id: 'amber', name: 'أصفر', hex: '#FBBF24', shape: 'square' },
];

const OPPOSITE_DIR: Record<ArrowDirection, ArrowDirection> = {
  up: 'down',
  down: 'up',
  right: 'left',
  left: 'right',
};

const DIR_COLORS = ['#38BDF8', '#F59E0B', '#34D399', '#FB7185'];

export function generateMathPuzzle(tier: number): MathPuzzle {
  let expression = '';
  let answer = 0;
  let prompt = 'اختر الناتج الصحيح';

  const variantRoll = Math.random();

  if (tier <= 1) {
    const isAdd = Math.random() < 0.6;
    if (isAdd) {
      const a = randInt(4, 24);
      const b = randInt(3, 19);
      answer = a + b;
      expression = `${a} + ${b} = ؟`;
    } else {
      const a = randInt(12, 35);
      const b = randInt(3, Math.min(a - 2, 18));
      answer = a - b;
      expression = `${a} − ${b} = ؟`;
    }
  } else if (tier === 2) {
    if (variantRoll < 0.4) {
      const a = randInt(3, 9);
      const b = randInt(3, 9);
      answer = a * b;
      expression = `${a} × ${b} = ؟`;
    } else if (variantRoll < 0.7) {
      const a = randInt(12, 42);
      const b = randInt(8, 29);
      answer = a + b;
      expression = `${a} + ${b} = ؟`;
    } else {
      const a = randInt(6, 22);
      const missing = randInt(4, 18);
      expression = `${a} + ؟ = ${a + missing}`;
      answer = missing;
      prompt = 'ما الرقم المفقود؟';
    }
  } else if (tier === 3) {
    if (variantRoll < 0.35) {
      const a = randInt(4, 12);
      const b = randInt(4, 11);
      answer = a * b;
      expression = `${a} × ${b} = ؟`;
    } else if (variantRoll < 0.68) {
      const divisor = randInt(3, 9);
      const quotient = randInt(4, 12);
      answer = quotient;
      expression = `${divisor * quotient} ÷ ${divisor} = ؟`;
    } else {
      const total = randInt(25, 65);
      const missing = randInt(7, 28);
      expression = `${total} − ؟ = ${total - missing}`;
      answer = missing;
      prompt = 'ما الرقم المفقود؟';
    }
  } else {
    if (variantRoll < 0.36) {
      const a = randInt(3, 9);
      const b = randInt(3, 8);
      const c = randInt(4, 19);
      const add = Math.random() < 0.5;
      answer = add ? a * b + c : a * b - c;
      expression = add ? `(${a} × ${b}) + ${c} = ؟` : `(${a} × ${b}) − ${c} = ؟`;
    } else if (variantRoll < 0.68) {
      const a = randInt(4, 12);
      const missing = randInt(3, 12);
      expression = `${a} × ؟ = ${a * missing}`;
      answer = missing;
      prompt = 'ما الرقم المفقود؟';
    } else if (variantRoll < 0.85) {
      const divisor = randInt(4, 11);
      const quotient = randInt(5, 14);
      answer = quotient;
      expression = `${divisor * quotient} ÷ ${divisor} = ؟`;
    } else {
      const a = randInt(4, 11);
      answer = a * a;
      expression = `${a}² = ؟`;
      prompt = 'كم يساوي مربّع العدد؟';
    }
  }

  const wrongSet = new Set<number>();
  const offsets = tier >= 3 ? [-10, -4, -3, -2, -1, 1, 2, 3, 4, 10] : [-5, -3, -2, -1, 1, 2, 3, 5];
  while (wrongSet.size < 3) {
    const candidate = answer + pick(offsets);
    if (candidate !== answer && candidate > 0 && !wrongSet.has(candidate)) {
      wrongSet.add(candidate);
    }
  }

  const shuffled = shuffle([answer, ...Array.from(wrongSet)]);
  return {
    kind: 'math',
    prompt,
    expression,
    options: shuffled.map((n) => String(n)),
    correctIndex: shuffled.indexOf(answer),
  };
}

export function generateStroopPuzzle(tier: number): StroopPuzzle {
  const wordItem = pick(STROOP_COLORS);
  const differentPool = STROOP_COLORS.filter((c) => c.id !== wordItem.id);
  const inkItem = tier <= 1 && Math.random() < 0.2 ? wordItem : pick(differentPool);

  const rule: 'ink' | 'word' = tier <= 1 ? (Math.random() < 0.7 ? 'ink' : 'word') : Math.random() < 0.52 ? 'ink' : 'word';
  const targetItem = rule === 'ink' ? inkItem : wordItem;

  const options = shuffle([...STROOP_COLORS]);
  return {
    kind: 'stroop',
    rule,
    wordText: wordItem.name,
    wordInkHex: inkItem.hex,
    wordInkName: inkItem.name,
    options,
    correctIndex: options.findIndex((o) => o.id === targetItem.id),
  };
}

export function generateMemoryPuzzle(level: LevelDef): MemoryPuzzle {
  const gridSize = level.memoryGridSize ?? 3;
  const totalCells = gridSize * gridSize;
  const count = Math.min(totalCells - 2, Math.max(3, level.memoryCount ?? 3));
  const indices = shuffle(Array.from({ length: totalCells }, (_, i) => i)).slice(0, count);
  const flashMs = Math.round((level.memoryFlashSec ?? 1.3) * 1000);

  return {
    kind: 'memory',
    gridSize,
    patternIndices: indices,
    flashMs,
    prompt: `تذكّر مواضع ${count} مربعات مضيئة`,
  };
}

function generateSequencePuzzle(tier: number): LogicPuzzle {
  let seq: number[] = [];
  let answer = 0;

  const patternType = tier <= 2 ? randInt(0, 2) : randInt(0, 4);

  if (patternType === 0) {
    const start = randInt(2, 18);
    const step = randInt(2, tier >= 3 ? 11 : 7);
    seq = [start, start + step, start + step * 2, start + step * 3];
    answer = start + step * 4;
  } else if (patternType === 1) {
    const start = randInt(1, 5);
    const mult = tier >= 3 && Math.random() < 0.4 ? 3 : 2;
    seq = [start, start * mult, start * mult * mult, start * mult * mult * mult];
    answer = start * Math.pow(mult, 4);
  } else if (patternType === 2) {
    const step = randInt(3, tier >= 3 ? 9 : 6);
    const start = step * 5 + randInt(4, 16);
    seq = [start, start - step, start - step * 2, start - step * 3];
    answer = start - step * 4;
  } else if (patternType === 3) {
    const start = randInt(2, 10);
    const baseStep = randInt(2, 4);
    seq = [start];
    let current = start;
    for (let i = 0; i < 3; i++) {
      current += baseStep + i * 2;
      seq.push(current);
    }
    answer = current + baseStep + 6;
  } else {
    const a = randInt(1, 5);
    const b = randInt(2, 6);
    seq = [a, b, a + b, a + b * 2];
    answer = seq[2] + seq[3];
  }

  const wrongSet = new Set<number>();
  const delta = Math.max(2, Math.round(Math.abs(seq[3] - seq[2]) * 0.5));
  const candidates = [-delta * 2, -delta, -2, -1, 1, 2, delta, delta * 2];
  while (wrongSet.size < 3) {
    const val = answer + pick(candidates);
    if (val !== answer && val >= 0 && !wrongSet.has(val)) {
      wrongSet.add(val);
    }
  }

  const options = shuffle([answer, ...Array.from(wrongSet)]);
  return {
    kind: 'logic',
    subType: 'sequence',
    prompt: 'أكمل التسلسل الرقمي التالي',
    sequenceItems: [...seq.map(String), '؟'],
    textOptions: options.map(String),
    correctIndex: options.indexOf(answer),
  };
}

function generateOddOneOutPuzzle(tier: number): LogicPuzzle {
  const oddGridSize: 3 | 4 = tier >= 3 ? 4 : 3;
  const total = oddGridSize * oddGridSize;
  const oddIndex = randInt(0, total - 1);

  const shapes: ('triangle' | 'arrow' | 'hex' | 'diamond' | 'cross' | 'bar')[] = [
    'triangle',
    'arrow',
    'hex',
    'diamond',
    'cross',
    'bar',
  ];
  const baseShape = pick(shapes);
  const baseRotation = pick([0, 90, 180, 270]);
  const baseHollow = Math.random() < 0.45;
  const baseCount = tier >= 4 && Math.random() < 0.4 ? randInt(1, 2) : 1;

  const diffMode = pick(
    baseShape === 'triangle' || baseShape === 'arrow'
      ? ['rotation', 'hollow', 'shape']
      : ['hollow', 'shape', 'rotation']
  );

  let oddShape = baseShape;
  let oddRotation = baseRotation;
  let oddHollow = baseHollow;

  if (diffMode === 'rotation' && (baseShape === 'triangle' || baseShape === 'arrow' || baseShape === 'bar')) {
    oddRotation = (baseRotation + (tier >= 4 ? 90 : 180)) % 360;
  } else if (diffMode === 'hollow') {
    oddHollow = !baseHollow;
  } else {
    oddShape = pick(shapes.filter((s) => s !== baseShape));
  }

  const oddCells = Array.from({ length: total }, (_, id) => ({
    id,
    shape: id === oddIndex ? oddShape : baseShape,
    rotation: id === oddIndex ? oddRotation : baseRotation,
    hollow: id === oddIndex ? oddHollow : baseHollow,
    count: baseCount,
  }));

  return {
    kind: 'logic',
    subType: 'odd',
    prompt: 'انقر على الشكل المختلف',
    oddGridSize,
    oddCells,
    oddCorrectIndex: oddIndex,
    correctIndex: oddIndex,
  };
}

export function generateLogicPuzzle(level: LevelDef): LogicPuzzle {
  const mix = level.logicMix ?? 'both';
  if (mix === 'sequence') return generateSequencePuzzle(level.tier);
  if (mix === 'odd') return generateOddOneOutPuzzle(level.tier);
  return Math.random() < 0.5 ? generateSequencePuzzle(level.tier) : generateOddOneOutPuzzle(level.tier);
}

function makeCompareExpr(tier: number): { expr: string; val: number } {
  const roll = Math.random();
  if (tier <= 1) {
    if (roll < 0.55) {
      const a = randInt(5, 22);
      const b = randInt(3, 18);
      return { expr: `${a} + ${b}`, val: a + b };
    }
    const a = randInt(14, 34);
    const b = randInt(3, Math.min(a - 2, 16));
    return { expr: `${a} − ${b}`, val: a - b };
  }
  if (tier === 2) {
    if (roll < 0.45) {
      const a = randInt(3, 9);
      const b = randInt(3, 9);
      return { expr: `${a} × ${b}`, val: a * b };
    }
    if (roll < 0.78) {
      const a = randInt(12, 38);
      const b = randInt(7, 25);
      return { expr: `${a} + ${b}`, val: a + b };
    }
    const a = randInt(28, 60);
    const b = randInt(8, 22);
    return { expr: `${a} − ${b}`, val: a - b };
  }
  if (roll < 0.4) {
    const a = randInt(4, 12);
    const b = randInt(3, 11);
    return { expr: `${a} × ${b}`, val: a * b };
  }
  if (roll < 0.7) {
    const d = randInt(2, 8);
    const q = randInt(5, 14);
    return { expr: `${d * q} ÷ ${d}`, val: q };
  }
  const a = randInt(3, 8);
  const b = randInt(3, 7);
  const c = randInt(2, 12);
  const isAdd = Math.random() < 0.5;
  return isAdd
    ? { expr: `(${a} × ${b}) + ${c}`, val: a * b + c }
    : { expr: `(${a} × ${b}) − ${c}`, val: a * b - c };
}

export function generateComparePuzzle(tier: number): ComparePuzzle {
  let right = makeCompareExpr(tier);
  let left = makeCompareExpr(tier);

  // Occasionally force an exact tie or close values so comparison stays sharp & fun
  const forceTie = Math.random() < 0.24;
  if (forceTie) {
    const target = right.val;
    if (target > 10 && Math.random() < 0.5) {
      const split = randInt(4, target - 4);
      left = { expr: `${split} + ${target - split}`, val: target };
    } else {
      const extra = randInt(4, 15);
      left = { expr: `${target + extra} − ${extra}`, val: target };
    }
  } else {
    // Re-roll if gap is too trivially huge
    let tries = 0;
    while (Math.abs(right.val - left.val) > (tier >= 3 ? 12 : 16) && tries < 6) {
      left = makeCompareExpr(tier);
      tries++;
    }
  }

  const correctIndex: 0 | 1 | 2 =
    right.val > left.val ? 0 : right.val === left.val ? 1 : 2;

  return {
    kind: 'compare',
    prompt: 'أي كفة أكبر قيمة؟',
    rightExpr: right.expr,
    leftExpr: left.expr,
    correctIndex,
  };
}

export function generateDirectionPuzzle(tier: number): DirectionPuzzle {
  const dirs: ArrowDirection[] = ['up', 'right', 'left', 'down'];
  const shownDirection = pick(dirs);
  const rule: 'same' | 'opposite' =
    tier <= 1 ? (Math.random() < 0.65 ? 'same' : 'opposite') : Math.random() < 0.45 ? 'same' : 'opposite';
  const targetDirection = rule === 'same' ? shownDirection : OPPOSITE_DIR[shownDirection];
  const options: ArrowDirection[] = ['up', 'right', 'left', 'down'];

  return {
    kind: 'direction',
    rule,
    shownDirection,
    targetDirection,
    options,
    correctIndex: options.indexOf(targetDirection),
    accentHex: pick(DIR_COLORS),
  };
}

export function generatePuzzle(level: LevelDef, lastKind?: PuzzleKind): Puzzle {
  let targetKind: PuzzleKind;
  if (level.mode === 'hybrid') {
    const all: PuzzleKind[] = ['math', 'stroop', 'memory', 'logic', 'compare', 'direction'];
    const pool = lastKind ? all.filter((k) => k !== lastKind) : all;
    targetKind = pick(pool);
  } else {
    targetKind = level.mode;
  }

  switch (targetKind) {
    case 'math':
      return generateMathPuzzle(level.tier);
    case 'stroop':
      return generateStroopPuzzle(level.tier);
    case 'memory':
      return generateMemoryPuzzle(level);
    case 'logic':
      return generateLogicPuzzle(level);
    case 'compare':
      return generateComparePuzzle(level.tier);
    case 'direction':
      return generateDirectionPuzzle(level.tier);
  }
}
