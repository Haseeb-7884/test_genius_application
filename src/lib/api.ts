// Light data layer for the app: plain fetch calls to the same database as the website
// (no database library is bundled). Read-only public data, using the public anon key.
//
// Battery and data friendly: the subject catalogue is read once and kept in memory for 30 minutes;
// questions are fetched only when a session starts. Nothing runs in the background.

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const CLOUD = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CATALOG_CACHE_MS = 30 * 60 * 1000;

export const dataConfigured = !!URL && !!KEY;

const TIMEOUT_MS = 15000; // a slow 2G/3G answer still fits; a dead connection does not hang forever
const RETRIES = 2; // weak signal: try up to 3 times, waiting 0.8 s then 1.6 s

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Thrown when the phone could not reach the server (no signal, timeout, server down). */
export class NetworkError extends Error {}

// The last failure in plain words, shown in small text under error messages so a problem in a
// build can be identified from a screenshot (e.g. a wrong app key vs. no internet).
let lastProblem = '';
export const lastConnectionProblem = () => lastProblem;
function describe(status: number | null, msg: string) {
  if (status === 401 || status === 403) return `Server refused the app key (HTTP ${status})`;
  if (status) return `Server error (HTTP ${status})`;
  if (/abort/i.test(msg)) return 'No answer from server (timeout)';
  return `Network error: ${msg || 'no connection'}`;
}

async function rest<T>(path: string, init?: RequestInit): Promise<T> {
  if (!URL || !KEY) { lastProblem = 'App settings missing in this build'; throw new NetworkError('not configured'); }
  let last: unknown;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    if (attempt) await wait(800 * 2 ** (attempt - 1));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${URL}/rest/v1/${path}`, {
        ...init,
        signal: ctrl.signal,
        headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(init?.headers || {}) },
      });
      // 4xx is a real answer (retrying will not help); 5xx / 429 are worth another try.
      if (res.ok) return (await res.json()) as T;
      last = new NetworkError(`HTTP ${res.status}`);
      lastProblem = describe(res.status, '');
      if (res.status < 500 && res.status !== 429) break;
    } catch (e) {
      last = e instanceof NetworkError ? e : new NetworkError(e instanceof Error ? e.message : 'network');
      lastProblem = describe(null, e instanceof Error ? e.message : '');
    } finally {
      clearTimeout(timer);
    }
  }
  throw last instanceof Error ? last : new NetworkError('network');
}

// ── Catalogue: categories → subjects, with MCQ counts ────────────────────────
export interface Subject {
  id: string; name: string; slug: string; categoryId: string; categoryName: string;
  total: number; easy: number; medium: number; hard: number;
}
export interface Category { id: string; name: string; slug: string; total: number; subjects: Subject[] }
export interface Catalog { categories: Category[]; subjects: Subject[]; totalMcqs: number }

let catalogCache: { at: number; value: Catalog } | null = null;

export async function fetchCatalog(force = false): Promise<Catalog> {
  if (!force && catalogCache && Date.now() - catalogCache.at < CATALOG_CACHE_MS) return catalogCache.value;
  if (!catalogLoading) {
    catalogLoading = loadCatalog().finally(() => { catalogLoading = null; });
  }
  try {
    return await catalogLoading;
  } catch (e) {
    // Weak or no signal: keep showing the last list we had rather than an error.
    if (catalogCache) return catalogCache.value;
    throw e;
  }
}

// Several screens may ask at once (Home, Subjects): they share one request.
let catalogLoading: Promise<Catalog> | null = null;

async function loadCatalog(): Promise<Catalog> {
  const [rows, stats] = await Promise.all([
    rest<{ id: string; name: string; slug: string; parent_id: string | null; is_hidden: boolean | null }[]>(
      'categories?select=id,name,slug,parent_id,is_hidden&order=name&limit=3000'),
    rest<{ category_id: string; subcategory_id: string; total: number; easy: number; medium: number; hard: number }[]>(
      'rpc/get_subcategory_mcq_public_stats', { method: 'POST', body: '{}' }),
  ]);

  const hidden = new Set(rows.filter((r) => r.is_hidden).map((r) => r.id));
  const byId = new Map(rows.map((r) => [r.id, r]));
  const statBySub = new Map(stats.map((s) => [s.subcategory_id, s]));

  const categories = new Map<string, Category>();
  for (const r of rows) {
    if (!r.parent_id && !hidden.has(r.id) && r.slug) categories.set(r.id, { id: r.id, name: r.name, slug: r.slug, total: 0, subjects: [] });
  }
  const subjects: Subject[] = [];
  for (const r of rows) {
    if (!r.parent_id || hidden.has(r.id) || hidden.has(r.parent_id) || !r.slug) continue;
    const cat = categories.get(r.parent_id);
    const st = statBySub.get(r.id);
    if (!cat || !st || !st.total) continue; // only subjects that have questions
    const subject: Subject = {
      id: r.id, name: r.name, slug: r.slug, categoryId: cat.id, categoryName: byId.get(r.parent_id)?.name || cat.name,
      total: st.total, easy: st.easy || 0, medium: st.medium || 0, hard: st.hard || 0,
    };
    cat.subjects.push(subject);
    cat.total += subject.total;
    subjects.push(subject);
  }
  const catList = [...categories.values()].filter((c) => c.subjects.length > 0).sort((a, b) => b.total - a.total);
  for (const c of catList) c.subjects.sort((a, b) => b.total - a.total);
  subjects.sort((a, b) => b.total - a.total);

  const value: Catalog = { categories: catList, subjects, totalMcqs: subjects.reduce((n, s) => n + s.total, 0) };
  catalogCache = { at: Date.now(), value };
  return value;
}

// ── Questions ────────────────────────────────────────────────────────────────
export type Difficulty = 'easy' | 'medium' | 'hard';
export interface Option { id: string; text: string; correct: boolean }
export interface Question { id: string; text: string; explanation: string | null; difficulty: Difficulty | null; options: Option[] }

// Bulk-upload bookkeeping such as "[Medium #287] … (Variant 287)" is never shown (same as the website).
const cleanText = (t: string) => t.replace(/^\s*\[[^\]]*\]\s*/, '').replace(/\s*\(variant\s*\d+\)\s*$/i, '').trim();
const norm = (t: string) => cleanText(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Options come in a new random order every time. "All of the above", "Both A and B", "None of these"
// and similar stay at the end (in their own order), because they only make sense there.
const FIXED_LAST = /\b(all|none|both|neither)\b.*\b(above|these|them|of the|and|nor)\b|^\s*(all|none|both|neither)\b/i;
function shuffleOptions(opts: Option[]): Option[] {
  const tail = opts.filter((o) => FIXED_LAST.test(o.text));
  return [...shuffle(opts.filter((o) => !FIXED_LAST.test(o.text))), ...tail];
}

type RpcRow = { id: string; question_text: string; explanation: string | null; difficulty: string | null; options: unknown };

async function rpcQuestions(subjectId: string, limit: number, difficulty: Difficulty | null): Promise<RpcRow[]> {
  return rest<RpcRow[]>('rpc/get_guest_practice_questions', {
    method: 'POST',
    body: JSON.stringify({ p_subcategory_id: subjectId, p_limit: Math.min(50, Math.max(1, limit)), p_difficulty: difficulty }),
  });
}

/**
 * One difficulty level. The server sends at most 50 random rows per call, so a long session
 * (e.g. 100 questions) is split into up to 3 calls sent together; duplicates are removed later.
 */
async function fetchLevel(subjectId: string, n: number, d: Difficulty | null): Promise<RpcRow[]> {
  let need = Math.ceil(n * 1.3) + 2; // a few extra to cover duplicates
  const sizes: number[] = [];
  while (need > 0 && sizes.length < 3) { const k = Math.min(50, need); sizes.push(k); need -= k; }
  const parts = await Promise.allSettled(sizes.map((k) => rpcQuestions(subjectId, k, d)));
  const ok = parts.filter((r): r is PromiseFulfilledResult<RpcRow[]> => r.status === 'fulfilled');
  if (!ok.length) throw (parts[0] as PromiseRejectedResult).reason;
  return ok.flatMap((r) => (Array.isArray(r.value) ? r.value : []));
}

/**
 * A batch of questions for one subject. `difficulty` = only that level; otherwise a mix
 * (about 50% easy, 30% medium, 20% hard, like the website), shuffled together.
 */
export async function fetchQuestions(subjectId: string, count: number, difficulty: Difficulty | null = null): Promise<Question[]> {
  const wanted = Math.max(1, Math.min(count, 100));
  const plan: [Difficulty | null, number][] = difficulty
    ? [[difficulty, wanted]]
    : [['easy', Math.round(wanted * 0.5)], ['medium', Math.round(wanted * 0.3)], ['hard', wanted - Math.round(wanted * 0.5) - Math.round(wanted * 0.3)]];

  // Ask for a few extra so duplicates and question without options can be dropped.
  if (!subjectId) return [];
  const settled = await Promise.allSettled(plan.map(([d, n]) => (n > 0 ? fetchLevel(subjectId, n, d) : Promise.resolve([] as RpcRow[]))));
  // One level failing on a weak connection still leaves a usable session; all failing is a network error.
  const failed = settled.filter((r) => r.status === 'rejected');
  if (failed.length === settled.length) throw (failed[0] as PromiseRejectedResult).reason;
  const batches = settled.map((r) => (r.status === 'fulfilled' && Array.isArray(r.value) ? r.value : []));
  const seen = new Set<string>();
  const picked: Question[] = [];
  const spare: Question[] = [];
  batches.forEach((rows, i) => {
    const target = plan[i][1];
    let taken = 0;
    for (const r of rows) {
      const opts = Array.isArray(r.options) ? (r.options as { id: string; option_text: string; is_correct: boolean }[]) : [];
      if (!r.question_text || opts.length < 2 || !opts.some((o) => o.is_correct)) continue;
      const key = norm(r.question_text);
      if (seen.has(key)) continue;
      seen.add(key);
      const q: Question = {
        id: r.id, text: cleanText(r.question_text), explanation: r.explanation?.trim() || null,
        difficulty: (['easy', 'medium', 'hard'].includes(r.difficulty || '') ? r.difficulty : null) as Difficulty | null,
        options: shuffleOptions(opts.map((o) => ({ id: o.id, text: o.option_text, correct: !!o.is_correct }))),
      };
      if (taken < target) { picked.push(q); taken++; } else spare.push(q);
    }
  });
  // A thin level is topped up from the others so the session still has the asked-for length.
  if (picked.length < wanted) picked.push(...spare.slice(0, wanted - picked.length));
  return shuffle(picked).slice(0, wanted);
}

export const formatCount = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')}K` : String(n));

/** Phone-sized Cloudinary image (f_auto, economy quality). Works with full links and bare image IDs. */
export function cardImage(url: string | null, width = 480): string | null {
  if (!url) return null;
  const step = `f_auto,q_auto:eco,c_limit,w_${width}`;
  if (!/^https?:\/\//.test(url)) return CLOUD ? `https://res.cloudinary.com/${CLOUD}/image/upload/${step}/${url.replace(/^\/+/, '')}` : null;
  const m = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:[a-z]{1,3}_[^/]+\/)*(.*)$/.exec(url);
  return m ? `${m[1]}${step}/${m[2]}` : url;
}
