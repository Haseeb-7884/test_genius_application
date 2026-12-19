import type { IconName } from '@/components/icon';

// Subject tiles cycle through the website's accent colours.
export const TILE: [IconName, string][] = [
  ['school', '#7c3aed'], ['quiz', '#2563eb'], ['target', '#059669'], ['book', '#d97706'],
  ['verified', '#db2777'], ['lightbulb', '#0891b2'], ['category', '#4f46e5'], ['trending', '#ea580c'],
];

// Category icons: the same keyword rules as the website (test_genius_website/src/lib/icons.ts),
// so a category shows the same icon in the app and on testgenius.pk. Keep both lists in the same order.
const ICON_RULES: [RegExp, IconName][] = [
  // Pakistan exams and boards
  [/mdcat|\bnums\b|medical\s?college/i, 'stethoscope'],
  [/\becat\b|engineering\s?entry/i, 'wrench'],
  [/\bcss\b|\bpms\b|\b(f|p|s|kp|b|ajk)psc\b|kppsc|public\s?service|commission/i, 'building'],
  [/\b(nts|ots|pts|uts|bts)\b|testing\s?service|test\s?service/i, 'clipboard'],
  [/police|\barmy\b|\bnavy\b|air\s?force|forces|\bfia\b|\basf\b|\banf\b|rangers/i, 'shield'],
  [/board|\bclass\s?\d|matric|intermediate|school|teach|headmaster|headmistress|educat|academic/i, 'school'],
  [/post[\s-]?wise|\bjobs?\b|recruit|clerk|officer/i, 'briefcase'],
  [/islam|quran|religio/i, 'moon'],
  [/current\s?affairs|pakistan\s?affairs|news/i, 'news'],
  [/pakistan\s?stud|pak\s?stud/i, 'flag'],
  // General subjects
  [/math|algebra|calculus|geometry|statistic/i, 'calculator'],
  [/physic/i, 'atom'],
  [/bio|genetic/i, 'dna'],
  [/chem/i, 'flask'],
  [/program|coding|software|web\s?dev|javascript|python|java\b/i, 'code'],
  [/computer\s?science|\bit\b|networking|hardware/i, 'cpu'],
  [/database|sql|data\s?base/i, 'database'],
  [/security|cyber/i, 'shield'],
  [/english|urdu|language|literature|grammar|linguistic/i, 'language'],
  [/history|historical/i, 'landmark'],
  [/business|finance|economic|accounting|commerce|marketing/i, 'briefcase'],
  [/medic|health|nursing|pharma|clinical/i, 'health'],
  [/engineer|mechanical|electrical|civil/i, 'wrench'],
  [/law|legal|constitution|act\s?\d{4}/i, 'scale'],
  [/art\b|design|drawing|paint/i, 'palette'],
  [/music|audio|sound/i, 'music'],
  [/geograph|earth\s?science/i, 'globe'],
  [/psycholog|behavior/i, 'brain'],
  [/writing|content|editor/i, 'pen'],
  [/general\s?knowledge|\bgk\b|aptitude|reasoning|\biq\b|trivia/i, 'lightbulb'],
  [/science/i, 'flask'],
  [/exam|certificat|test\s?prep/i, 'award'],
];

export function categoryIcon(name: string): IconName {
  for (const [pattern, icon] of ICON_RULES) if (pattern.test(name)) return icon;
  return 'book';
}

// The website's category colours (blue, green, purple, orange, red, indigo, pink, teal; 500 → 700 gradient).
const CATEGORY_COLORS: [string, string][] = [
  ['#3b82f6', '#1d4ed8'], ['#22c55e', '#15803d'], ['#a855f7', '#7e22ce'], ['#f97316', '#c2410c'],
  ['#ef4444', '#b91c1c'], ['#6366f1', '#4338ca'], ['#ec4899', '#be185d'], ['#14b8a6', '#0f766e'],
];

/** Gradient background style for a category tile, by its position in the list. */
export function categoryTile(index: number) {
  const [from, to] = CATEGORY_COLORS[((index % CATEGORY_COLORS.length) + CATEGORY_COLORS.length) % CATEGORY_COLORS.length];
  return { backgroundColor: to, backgroundImage: `linear-gradient(135deg, ${from}, ${to})` };
}
