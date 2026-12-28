import type { DifficultyLabel, LevelDef, LevelMode, PlayerRank, WorldDef } from './types';

export const TOTAL_LEVELS = 100;

interface WorldSpec {
  id: number;
  title: string;
  subtitle: string;
  accent: string;
  difficultyLabel: DifficultyLabel;
  tierBase: number;
  baseTime: number;
  minTimeFloor: number;
  baseRounds: number;
  modeCycle: LevelMode[];
  titles: string[];
}

const WORLD_SPECS: WorldSpec[] = [
  {
    id: 1,
    title: 'الإحماء والتركيز',
    subtitle: 'مدخل سلس لتنشيط الانتباه والسرعة الأساسية',
    accent: '#38BDF8',
    difficultyLabel: 'سهل',
    tierBase: 1,
    baseTime: 9.6,
    minTimeFloor: 7.4,
    baseRounds: 6,
    modeCycle: ['math', 'stroop', 'memory', 'compare', 'logic', 'direction', 'math', 'memory', 'stroop', 'hybrid'],
    titles: [
      'الخطوة الأولى',
      'تمييز الألوان',
      'وميض البداية',
      'الميزان السريع',
      'العين الفاحصة',
      'سهم التركيز',
      'جمع وطرح خاطف',
      'ذاكرة الثلاثيات',
      'خدعة الكلمة',
      'بوابة الإحماء',
    ],
  },
  {
    id: 2,
    title: 'يقظة الأرقام',
    subtitle: 'إيقاع أسرع في الحساب والمقارنات والأنماط',
    accent: '#60A5FA',
    difficultyLabel: 'سهل',
    tierBase: 1,
    baseTime: 8.8,
    minTimeFloor: 6.7,
    baseRounds: 7,
    modeCycle: ['math', 'compare', 'logic', 'direction', 'stroop', 'memory', 'compare', 'math', 'logic', 'hybrid'],
    titles: [
      'شرارة الحساب',
      'أكبر أم أصغر',
      'الشكل الدخيل',
      'انعكاس السهم',
      'لون الخط',
      'مربعات النور',
      'معادلة في كفة',
      'سرعة البديهة',
      'سلسلة الأعداد',
      'اختبار اليقظة',
    ],
  },
  {
    id: 3,
    title: 'إيقاع الذكاء',
    subtitle: 'معادلات ضرب ومجهول وتبديل ذهني متواصل',
    accent: '#F59E0B',
    difficultyLabel: 'متوسط',
    tierBase: 2,
    baseTime: 8.2,
    minTimeFloor: 6.0,
    baseRounds: 8,
    modeCycle: ['logic', 'math', 'direction', 'memory', 'compare', 'stroop', 'math', 'logic', 'direction', 'hybrid'],
    titles: [
      'متواليات ذكية',
      'الرقم المفقود',
      'ضد الاتجاه',
      'خريطة الذاكرة',
      'مقارنة دقيقة',
      'تضارب الإشارات',
      'جداول الضرب',
      'قراءة النمط',
      'إشارات متقاطعة',
      'عقدة الذكاء',
    ],
  },
  {
    id: 4,
    title: 'سرعة المقارنة',
    subtitle: 'مفاضلة فورية بين العمليات والتفاصيل الدقيقة',
    accent: '#FBBF24',
    difficultyLabel: 'متقدم',
    tierBase: 2,
    baseTime: 7.6,
    minTimeFloor: 5.5,
    baseRounds: 9,
    modeCycle: ['compare', 'stroop', 'math', 'logic', 'memory', 'compare', 'direction', 'stroop', 'math', 'hybrid'],
    titles: [
      'كفة الأرقام',
      'إرباك الألوان',
      'قسمة سريعة',
      'دوران الأشكال',
      'وميض أربع خانات',
      'المتعادلون',
      'مسار الأسهم',
      'ردة الفعل',
      'حساب مضاعف',
      'بوابة المقارنة',
    ],
  },
  {
    id: 5,
    title: 'تحدي الاتجاهات',
    subtitle: 'تبديل فوري بين المطابقة والعكس تحت الضغط',
    accent: '#FB923C',
    difficultyLabel: 'متقدم',
    tierBase: 3,
    baseTime: 7.1,
    minTimeFloor: 5.0,
    baseRounds: 10,
    modeCycle: ['direction', 'memory', 'compare', 'math', 'logic', 'stroop', 'direction', 'compare', 'memory', 'hybrid'],
    titles: [
      'البوصلة الخاطفة',
      'شبكة ٤×٤',
      'سباق الكفتين',
      'معادلات خاطفة',
      'تسلسل تصاعدي',
      'تذبذب الألوان',
      'المرايا السريعة',
      'حكم اللحظة',
      'ذاكرة الضوء',
      'نصف الطريق',
    ],
  },
  {
    id: 6,
    title: 'الذاكرة العميقة',
    subtitle: 'أنماط بصرية أعقد ووقت عرض أقصر',
    accent: '#34D399',
    difficultyLabel: 'صعب',
    tierBase: 3,
    baseTime: 6.7,
    minTimeFloor: 4.7,
    baseRounds: 10,
    modeCycle: ['memory', 'logic', 'stroop', 'direction', 'math', 'memory', 'compare', 'logic', 'stroop', 'hybrid'],
    titles: [
      'عدسة الذاكرة',
      'الفرق الخفي',
      'سرعة الإدراك',
      'بوصلة العكس',
      'أقواس وعمليات',
      'خمسة أضواء',
      'كفتا الذكاء',
      'لغز المتتالية',
      'نبض الألوان',
      'درع الذاكرة',
    ],
  },
  {
    id: 7,
    title: 'عاصفة المنطق',
    subtitle: 'تسلسلات مركّبة وفروقات هندسية سريعة',
    accent: '#10B981',
    difficultyLabel: 'صعب',
    tierBase: 4,
    baseTime: 6.2,
    minTimeFloor: 4.3,
    baseRounds: 11,
    modeCycle: ['logic', 'compare', 'math', 'memory', 'direction', 'stroop', 'logic', 'math', 'compare', 'hybrid'],
    titles: [
      'شفرة الأعداد',
      'موازنة سريعة',
      'جبر ذهني',
      'لمحة فولاذية',
      'تبديل الاتجاه',
      'فخ مزدوج',
      'ملاحظة الصقر',
      'ضرب وقسمة',
      'قرار خاطف',
      'قلب العاصفة',
    ],
  },
  {
    id: 8,
    title: 'اختبار النبض',
    subtitle: 'سرعة عالية وتنقل مفاجئ بين جميع المهارات',
    accent: '#2DD4BF',
    difficultyLabel: 'صعب',
    tierBase: 4,
    baseTime: 5.8,
    minTimeFloor: 4.0,
    baseRounds: 12,
    modeCycle: ['hybrid', 'direction', 'stroop', 'math', 'memory', 'compare', 'logic', 'hybrid', 'stroop', 'hybrid'],
    titles: [
      'الإيقاع المزدوج',
      'وميض الأسهم',
      'ألوان البرق',
      'حساب مضغوط',
      'الذاكرة الحادة',
      'ميزان البرق',
      'شبكة الرموز',
      'موجة السرعة',
      'اختبار التوتر',
      'بوابة النخبة',
    ],
  },
  {
    id: 9,
    title: 'ساحة الأساتذة',
    subtitle: 'مستويات النخبة بزمن متقلص وتركيز أقصى',
    accent: '#FB7185',
    difficultyLabel: 'خاطف',
    tierBase: 5,
    baseTime: 5.3,
    minTimeFloor: 3.6,
    baseRounds: 13,
    modeCycle: ['math', 'compare', 'direction', 'memory', 'stroop', 'logic', 'hybrid', 'direction', 'compare', 'hybrid'],
    titles: [
      'برق الأرقام',
      'المقارنة القصوى',
      'إشارات النخبة',
      'ستة مربعات',
      'دوامة الألوان',
      'متاهة المنطق',
      'صراع المهارات',
      'الرد الخاطف',
      'دقة الأستاذ',
      'عرش الأساتذة',
    ],
  },
  {
    id: 10,
    title: 'قمة الأساطير',
    subtitle: 'العشرة الأخيرة نحو المرحلة المئة الأسطورية',
    accent: '#F43F5E',
    difficultyLabel: 'خاطف',
    tierBase: 5,
    baseTime: 4.9,
    minTimeFloor: 3.3,
    baseRounds: 14,
    modeCycle: ['hybrid', 'memory', 'stroop', 'math', 'compare', 'logic', 'direction', 'hybrid', 'hybrid', 'hybrid'],
    titles: [
      'العد التنازلي',
      'ذاكرة الأسطورة',
      'انفجار الألوان',
      'عاصفة الحساب',
      'حكم الثواني',
      'عبقري الأنماط',
      'سرعة الضوء',
      'الاختبار قبل الأخير',
      'عتبة المئة',
      'تاج الأساطير',
    ],
  },
];

export const WORLDS: WorldDef[] = WORLD_SPECS.map((spec) => ({
  id: spec.id,
  title: spec.title,
  subtitle: spec.subtitle,
  accent: spec.accent,
  difficultyLabel: spec.difficultyLabel,
  levelIds: Array.from({ length: 10 }, (_, idx) => (spec.id - 1) * 10 + idx + 1),
}));

const MODE_SUBTITLES: Record<LevelMode, string> = {
  math: 'حساب ذهني وأرقام مفقودة تحت الضغط',
  stroop: 'لون الخط أم معنى الكلمة؟',
  memory: 'احفظ المربعات المضيئة وأعد تشكيلها',
  logic: 'متواليات عددية واكتشاف الشكل المختلف',
  compare: 'حدّد القيمة الأكبر أو التساوي فورًا',
  direction: 'اتبع السهم أو اعكسه حسب التعليمات',
  hybrid: 'تحدٍ مختلط ينتقل بين جميع المهارات',
};

function computeDifficultyLabel(tier: number): DifficultyLabel {
  if (tier <= 1) return 'سهل';
  if (tier === 2) return 'متوسط';
  if (tier === 3) return 'متقدم';
  if (tier === 4) return 'صعب';
  return 'خاطف';
}

export const LEVELS: LevelDef[] = WORLD_SPECS.flatMap((spec) =>
  spec.titles.map((title, idx) => {
    const id = (spec.id - 1) * 10 + idx + 1;
    const mode = spec.modeCycle[idx];
    const progressRatio = (id - 1) / (TOTAL_LEVELS - 1);

    // Smoothly step tier from 1 -> 5 across all 100 levels
    const tier = Math.min(5, Math.max(1, spec.tierBase + (idx >= 7 && spec.tierBase < 5 ? 1 : 0)));
    const difficultyLabel = computeDifficultyLabel(tier);

    // Rounds increase gradually from 6 to 18 (Level 100 climax!)
    const isBoss = idx === 9;
    const baseTargetRounds = spec.baseRounds + Math.floor(idx / 3) + (isBoss ? 2 : 0);
    const targetRounds = id === 100 ? 18 : mode === 'memory' ? Math.max(5, Math.min(10, baseTargetRounds - 2)) : Math.min(16, baseTargetRounds);

    // Time gently shrinks within each world and inside each stage
    const timePerRound = Number(
      Math.max(
        mode === 'memory' ? 7.2 : 4.2,
        spec.baseTime - idx * 0.08 + (mode === 'memory' ? 1.8 : 0) + (mode === 'direction' ? -0.35 : 0)
      ).toFixed(1)
    );
    const minTimePerRound = Number(
      Math.max(mode === 'memory' ? 5.6 : 3.0, Math.min(timePerRound - 0.8, spec.minTimeFloor + (mode === 'memory' ? 1.2 : 0))).toFixed(1)
    );
    const timeStepDown = Number(((timePerRound - minTimePerRound) / Math.max(3, targetRounds - 1)).toFixed(2));

    // Memory grid progression: 3x3 early -> 4x4 from level 24 onward, 3 -> 7 tiles
    const memoryGridSize: 3 | 4 = id >= 24 ? 4 : 3;
    const memoryCount = Math.min(memoryGridSize === 3 ? 5 : 7, 3 + Math.floor(progressRatio * 4.5));
    const memoryFlashSec = Number(Math.max(0.95, 1.55 - progressRatio * 0.6).toFixed(2));

    // Logic mix cycles between odd-one-out, sequence, and both
    const logicMix: 'sequence' | 'odd' | 'both' =
      id <= 8 ? 'odd' : id <= 18 && id % 2 === 0 ? 'sequence' : 'both';

    // Fair, motivating star thresholds based on targetRounds (max ~200/round on fast streaks)
    const star2 = Math.round(targetRounds * (112 + tier * 6));
    const star3 = Math.round(targetRounds * (148 + tier * 7));

    return {
      id,
      worldId: spec.id,
      title,
      subtitle: MODE_SUBTITLES[mode],
      mode,
      targetRounds,
      timePerRound,
      timeStepDown,
      minTimePerRound,
      maxLives: 3,
      tier,
      difficultyLabel,
      starThresholds: [star2, star3],
      memoryGridSize,
      memoryCount,
      memoryFlashSec,
      logicMix,
    };
  })
);

export const MODE_LABELS: Record<LevelDef['mode'], string> = {
  math: 'حساب خاطف',
  stroop: 'فخ الألوان',
  memory: 'ذاكرة النمط',
  logic: 'منطق وملاحظة',
  compare: 'المقارنة الخاطفة',
  direction: 'الأسهم الخاطفة',
  hybrid: 'تحدٍ مختلط',
};

export const MODE_DESCRIPTIONS: Record<LevelDef['mode'], string> = {
  math: 'احسب الناتج أو الرقم المفقود قبل نفاد الوقت.',
  stroop: 'انتبه للتعليمات أعلى البطاقة: هل المطلوب لون الخط أم الكلمة المكتوبة؟',
  memory: 'احفظ المربعات المضيئة ثم انقر عليها فور اختفائها.',
  logic: 'أكمل التسلسل الرقمي أو اكتشف الشكل المختلف داخل الشبكة.',
  compare: 'قارن بين القيمتين يمينًا ويسارًا وحدّد الأكبر أو التساوي فورًا.',
  direction: 'انقر السهم الموافق أو المعاكس حسب القاعدة المعروضة أعلى الشاشة.',
  hybrid: 'تنتقل الجولات تلقائيًا بين الحساب والألوان والذاكرة والمنطق والمقارنة والأسهم.',
};

const RANK_TIERS: { title: string; minStars: number }[] = [
  { title: 'مبتدئ سريع', minStars: 0 },
  { title: 'متحدٍ يقظ', minStars: 15 },
  { title: 'محترف التركيز', minStars: 40 },
  { title: 'صانع الإيقاع', minStars: 80 },
  { title: 'عبقري النبض', minStars: 130 },
  { title: 'سيد السرعة', minStars: 190 },
  { title: 'أسطورة المئة', minStars: 260 },
];

export function getPlayerRank(totalStars: number): PlayerRank {
  let idx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (totalStars >= RANK_TIERS[i].minStars) {
      idx = i;
    }
  }
  const current = RANK_TIERS[idx];
  const next = RANK_TIERS[idx + 1] ?? null;
  return {
    title: current.title,
    minStars: current.minStars,
    nextStars: next ? next.minStars : null,
    nextTitle: next ? next.title : null,
  };
}

export function getLevelById(id: number): LevelDef {
  return LEVELS.find((lvl) => lvl.id === id) ?? LEVELS[0];
}

export function getRoundTimeLimit(level: LevelDef, roundIndex: number): number {
  const reduced = level.timePerRound - roundIndex * level.timeStepDown;
  return Number(Math.max(level.minTimePerRound, reduced).toFixed(2));
}

export function getEndlessLevelConfig(roundNumber: number): LevelDef {
  const tier = Math.min(5, 1 + Math.floor((roundNumber - 1) / 5));
  const timePerRound = Math.max(3.2, 8.2 - (roundNumber - 1) * 0.18);
  const difficultyLabel = computeDifficultyLabel(tier);

  return {
    id: 0,
    worldId: 0,
    title: 'التحدي اللانهائي',
    subtitle: 'تزداد السرعة والصعوبة مع كل جولة',
    mode: 'hybrid',
    targetRounds: 999,
    timePerRound: Number(timePerRound.toFixed(2)),
    timeStepDown: 0.18,
    minTimePerRound: 3.2,
    maxLives: 3,
    tier,
    difficultyLabel,
    memoryGridSize: tier >= 3 ? 4 : 3,
    memoryCount: Math.min(7, 3 + Math.floor(tier * 0.8)),
    memoryFlashSec: Math.max(0.95, 1.45 - tier * 0.08),
    logicMix: 'both',
    starThresholds: [1500, 3000],
  };
}
