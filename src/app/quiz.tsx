import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, Animated, AppState, BackHandler, Easing, Modal, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { Pressable } from '@/components/pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { goBack } from '@/components/ui';
import { Brand, MaxContentWidth, Radius, Spacing, HeaderTopGap } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fetchQuestions, type Difficulty, type Question } from '@/lib/api';
import { DRILL_SECONDS, MOCK_SECONDS_PER_QUESTION, MODES, type Mode } from '@/lib/modes';

// The attempt screen for all three modes.
// Battery: one 1-second timer, only in Drill / Mock, only while this screen is open and the app is in front.

const GREEN = '#059669';
const RED = '#dc2626';
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const PRAISE = ['Excellent!', 'Well done!', 'Spot on!', 'Brilliant!', 'Correct!', 'Great answer!'];
const NUDGE = ['Not quite. Read the explanation.', 'Close one! Keep going.', 'Good try, learn this one.'];
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

// Question text may hold simple HTML from the editor; the app shows plain text.
const plain = (t: string | null | undefined) => String(t ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>\s*<p[^>]*>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => safeChar(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, h) => safeChar(parseInt(h, 16)))
  .replace(/&amp;/g, '&').trim();
const safeChar = (code: number) => (code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '');

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;

type Phase = 'loading' | 'error' | 'empty' | 'quiz' | 'result';

export default function QuizScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const p = useLocalSearchParams<{ subjectId: string; subjectName?: string; mode?: string; difficulty?: string; count?: string }>();
  const mode: Mode = (p.mode && p.mode in MODES ? p.mode : 'practice') as Mode;
  const info = MODES[mode];
  const difficulty = (['easy', 'medium', 'hard'].includes(p.difficulty || '') ? p.difficulty : null) as Difficulty | null;
  const count = Math.max(1, Math.min(100, Number(p.count) || 20));

  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('loading');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [revealed, setRevealed] = useState(false); // practice / drill: answer shown for the current question
  const [marked, setMarked] = useState<Set<string>>(new Set()); // mock: marked for review
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [message, setMessage] = useState<{ text: string; good: boolean } | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const q = questions[idx];
  const total = questions.length;
  const timed = mode !== 'practice';

  // ── Load a fresh set ─────────────────────────────────────────────────
  useEffect(() => {
    let alive = true;
    setPhase('loading');
    fetchQuestions(p.subjectId, count, difficulty)
      .then((qs) => {
        if (!alive) return;
        if (!qs.length) { setPhase('empty'); return; }
        setQuestions(qs); setIdx(0); setAnswers({}); setRevealed(false); setMarked(new Set());
        setStreak(0); setBestStreak(0); setMessage(null); setPaletteOpen(false);
        setTimeLeft(mode === 'drill' ? DRILL_SECONDS : mode === 'mock' ? qs.length * MOCK_SECONDS_PER_QUESTION : 0);
        setStartedAt(Date.now());
        setPhase('quiz');
      })
      .catch(() => alive && setPhase('error'));
    return () => { alive = false; };
  }, [p.subjectId, count, difficulty, mode, round]);

  // ── Timer (only when needed) ─────────────────────────────────────────
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);
  const ticking = phase === 'quiz' && timed && appActive && !(mode === 'drill' && revealed);
  useEffect(() => {
    if (!ticking) return;
    const id = setInterval(() => setTimeLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [ticking]);

  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (advanceTimer.current) clearTimeout(advanceTimer.current); }, []);

  const finish = useCallback(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setElapsed(Math.round((Date.now() - startedAt) / 1000));
    setPaletteOpen(false);
    setPhase('result');
  }, [startedAt]);

  const goNext = useCallback(() => {
    if (idx + 1 >= total) { finish(); return; }
    setIdx((i) => i + 1);
    setRevealed(false);
    setMessage(null);
    if (mode === 'drill') setTimeLeft(DRILL_SECONDS);
  }, [idx, total, finish, mode]);

  // Time up: Drill shows the answer and moves on; Mock submits.
  useEffect(() => {
    if (phase !== 'quiz' || !timed || timeLeft > 0) return;
    if (mode === 'mock') { finish(); return; }
    if (!revealed && q) {
      setAnswers((a) => ({ ...a, [q.id]: null }));
      setRevealed(true);
      setStreak(0);
      setMessage({ text: "Time's up!", good: false });
      advanceTimer.current = setTimeout(goNext, 1400);
    }
  }, [timeLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Answering ────────────────────────────────────────────────────────
  const choose = (optionId: string) => {
    if (!q || phase !== 'quiz') return;
    if (mode === 'mock') { setAnswers((a) => ({ ...a, [q.id]: optionId })); return; }
    if (revealed) return;
    const correct = !!q.options.find((o) => o.id === optionId)?.correct;
    setAnswers((a) => ({ ...a, [q.id]: optionId }));
    setRevealed(true);
    if (correct) {
      const n = streak + 1;
      setStreak(n);
      setBestStreak((b) => Math.max(b, n));
      setMessage({ text: n >= 3 ? `${n} in a row! Keep it up` : pick(PRAISE), good: true });
    } else {
      setStreak(0);
      setMessage({ text: pick(NUDGE), good: false });
    }
    if (mode === 'drill') advanceTimer.current = setTimeout(goNext, correct ? 900 : 1600);
  };

  const skip = () => { if (q) setAnswers((a) => ({ ...a, [q.id]: a[q.id] ?? null })); setStreak(0); goNext(); };

  const toggleMark = () => {
    if (!q) return;
    setMarked((m) => { const n = new Set(m); if (n.has(q.id)) n.delete(q.id); else n.add(q.id); return n; });
  };

  const confirmSubmit = () => {
    const left = questions.filter((x) => !answers[x.id]).length;
    Alert.alert('Submit test?', left ? `You have ${left} unanswered question${left > 1 ? 's' : ''}.` : 'All questions answered. Ready to see your result?', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Submit', style: 'destructive', onPress: finish },
    ]);
  };

  // ── Leaving mid-way asks first ───────────────────────────────────────
  const confirmQuit = useCallback(() => {
    if (phase !== 'quiz') { goBack(); return true; }
    Alert.alert('Leave this test?', 'Your progress will not be saved. Next time you will get a new set of questions with the options in a new order.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave anyway', style: 'destructive', onPress: goBack },
    ]);
    return true;
  }, [phase]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', confirmQuit);
    return () => sub.remove();
  }, [confirmQuit]);

  // ── Animations (native driver) ───────────────────────────────────────
  const progress = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(1)).current;
  const toast = useRef(new Animated.Value(0)).current;
  const answeredCount = useMemo(() => questions.filter((x) => answers[x.id]).length, [questions, answers]);
  const progressValue = total ? (mode === 'mock' ? answeredCount / total : (idx + (revealed ? 1 : 0)) / total) : 0;

  useEffect(() => {
    Animated.timing(progress, { toValue: progressValue, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [progressValue, progress]);
  useEffect(() => {
    enter.setValue(0);
    Animated.timing(enter, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [idx, round, enter]);
  useEffect(() => {
    if (!message) { toast.setValue(0); return; }
    toast.setValue(0);
    Animated.spring(toast, { toValue: 1, friction: 6, tension: 120, useNativeDriver: true }).start();
  }, [message, toast]);

  // ── Screens ──────────────────────────────────────────────────────────
  if (phase === 'loading' || phase === 'error' || phase === 'empty') {
    return (
      <View style={[s.center, { backgroundColor: t.background, paddingTop: insets.top }]}>
        {phase === 'loading' ? (
          <>
            <View style={[s.loadingIcon, { backgroundColor: info.soft }]}><Icon name={info.icon} size={30} color={info.color} /></View>
            <Text style={[s.loadingTitle, { color: t.text }]}>Getting your {info.title.toLowerCase()} ready…</Text>
            <ActivityIndicator color={info.color} style={{ marginTop: Spacing.md }} />
            {/* Slow connection: the student can always get out (swipe-back is off on this screen). */}
            <View style={{ marginTop: Spacing.xl }}><SmallButton label="Cancel" onPress={goBack} outline /></View>
          </>
        ) : phase === 'empty' ? (
          <>
            <Icon name="search" size={36} color={t.muted} />
            <Text style={[s.loadingTitle, { color: t.text }]}>No questions here yet</Text>
            <Text style={{ color: t.muted, textAlign: 'center' }}>Try another difficulty level or another subject.</Text>
            <View style={{ marginTop: Spacing.lg }}><SmallButton label="Go back" onPress={goBack} /></View>
          </>
        ) : (
          <>
            <Icon name="cancel" size={36} color={t.muted} />
            <Text style={[s.loadingTitle, { color: t.text }]}>Could not load questions</Text>
            <Text style={{ color: t.muted, textAlign: 'center' }}>Your internet seems slow or off. Check it and try again.</Text>
            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg }}>
              <SmallButton label="Go back" onPress={goBack} outline />
              <SmallButton label="Try again" onPress={() => setRound((r) => r + 1)} />
            </View>
          </>
        )}
      </View>
    );
  }

  if (phase === 'result') {
    return (
      <Result
        questions={questions} answers={answers} mode={mode} elapsed={elapsed} bestStreak={bestStreak}
        subjectName={p.subjectName || 'Subject'} onRetry={() => setRound((r) => r + 1)} onDone={goBack}
      />
    );
  }

  const chosen = q ? answers[q.id] : undefined;
  const lowTime = timed && timeLeft <= (mode === 'drill' ? 5 : 60);

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      {/* ── Top bar ─────────────────────────────────────────────── */}
      <View style={[s.top, { paddingTop: insets.top + Spacing.md, backgroundColor: t.card, borderColor: t.border }]}>
        <View style={s.topRow}>
          <Pressable onPress={confirmQuit} hitSlop={10} style={[s.iconBtn, { backgroundColor: t.chip }]} accessibilityLabel="Leave">
            <Icon name="close" size={20} color={t.text} />
          </Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={[s.topMode, { color: info.color }]}>{info.title.toUpperCase()}</Text>
            <Text style={[s.topCount, { color: t.text }]}>Question {idx + 1} of {total}</Text>
          </View>
          {timed ? (
            <View style={[s.pill, { backgroundColor: lowTime ? 'rgba(220,38,38,0.12)' : t.chip }]}>
              <Icon name="timer" size={15} color={lowTime ? RED : t.text} />
              <Text style={[s.pillText, { color: lowTime ? RED : t.text }]}>{mode === 'drill' ? `${timeLeft}s` : clock(timeLeft)}</Text>
            </View>
          ) : (
            <View style={[s.pill, { backgroundColor: streak ? 'rgba(234,88,12,0.12)' : t.chip }]}>
              <Icon name="fire" size={15} color={streak ? '#ea580c' : t.muted} />
              <Text style={[s.pillText, { color: streak ? '#ea580c' : t.muted }]}>{streak}</Text>
            </View>
          )}
        </View>
        <View style={[s.track, { backgroundColor: t.chip }]}>
          <Animated.View style={[s.fill, { backgroundColor: info.color, transform: [{ scaleX: progress }] }]} />
        </View>
        {mode === 'drill' && streak > 0 && (
          <Text style={s.streakLine}>Streak {streak}</Text>
        )}
      </View>

      {/* ── Question ────────────────────────────────────────────── */}
      <ScrollView contentContainerStyle={[s.body, { paddingBottom: Spacing.xxxl * 3 + insets.bottom }]}>
        {q && (
          <Animated.View style={{ opacity: enter, transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }] }}>
            <View style={s.qMeta}>
              {q.difficulty && <Text style={[s.diff, { color: q.difficulty === 'easy' ? GREEN : q.difficulty === 'medium' ? '#d97706' : RED }]}>{q.difficulty.toUpperCase()}</Text>}
              {mode === 'mock' && marked.has(q.id) && <Text style={[s.diff, { color: '#d97706' }]}>MARKED</Text>}
            </View>
            <Text style={[s.question, { color: t.text }]}>{plain(q.text)}</Text>

            <View style={{ gap: Spacing.sm, marginTop: Spacing.lg }}>
              {q.options.map((o, i) => {
                const picked = chosen === o.id;
                let state: 'idle' | 'picked' | 'correct' | 'wrong' | 'dim' = picked ? 'picked' : 'idle';
                if (revealed && mode !== 'mock') state = o.correct ? 'correct' : picked ? 'wrong' : 'dim';
                return <OptionRow key={o.id} letter={LETTERS[i] || '•'} text={plain(o.text)} state={state} accent={info.color} onPress={() => choose(o.id)} disabled={mode !== 'mock' && revealed} />;
              })}
            </View>

            {message && (
              <Animated.View style={[s.toast, { backgroundColor: message.good ? 'rgba(5,150,105,0.12)' : 'rgba(220,38,38,0.10)', opacity: toast, transform: [{ scale: toast.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
                <Icon name={message.good ? (streak >= 3 ? 'fire' : 'celebrate') : 'lightbulb'} size={20} color={message.good ? GREEN : RED} />
                <Text style={[s.toastText, { color: message.good ? GREEN : RED }]}>{message.text}</Text>
              </Animated.View>
            )}

            {mode === 'practice' && revealed && q.explanation && (
              <View style={[s.explain, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="lightbulb" size={16} color={Brand.purple} />
                  <Text style={{ color: Brand.purple, fontWeight: '800', fontSize: 13 }}>Explanation</Text>
                </View>
                <Text style={{ color: t.body, fontSize: 14.5, lineHeight: 21 }}>{plain(q.explanation)}</Text>
              </View>
            )}
          </Animated.View>
        )}
      </ScrollView>

      {/* ── Bottom actions ──────────────────────────────────────── */}
      {mode !== 'drill' && (
        <View style={[s.bottom, { backgroundColor: t.card, borderColor: t.border, paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={s.bottomRow}>
            {mode === 'practice' ? (
              revealed ? (
                <BigButton label={idx + 1 >= total ? 'See result' : 'Next question'} color={info.color} onPress={goNext} icon="arrow" />
              ) : (
                <>
                  <Text style={{ color: t.muted, flex: 1, fontSize: 13 }}>Tap an option to answer</Text>
                  <SmallButton label="Skip" onPress={skip} outline />
                </>
              )
            ) : (
              <>
                <Pressable onPress={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} style={[s.navBtn, { borderColor: t.border, opacity: idx === 0 ? 0.4 : 1 }]} accessibilityLabel="Previous">
                  <Icon name="back" size={20} color={t.text} />
                </Pressable>
                <Pressable onPress={toggleMark} style={[s.navBtn, { borderColor: q && marked.has(q.id) ? '#d97706' : t.border }]} accessibilityLabel="Mark for review">
                  <Icon name={q && marked.has(q.id) ? 'bookmark' : 'bookmarkOutline'} size={20} color={q && marked.has(q.id) ? '#d97706' : t.text} />
                </Pressable>
                <Pressable onPress={() => setPaletteOpen(true)} style={[s.navBtn, { borderColor: t.border }]} accessibilityLabel="All questions">
                  <Icon name="grid" size={20} color={t.text} />
                </Pressable>
                {idx + 1 >= total
                  ? <BigButton label="Submit" color={info.color} onPress={confirmSubmit} icon="check" />
                  : <BigButton label="Next" color={info.color} onPress={() => setIdx((i) => i + 1)} icon="arrow" />}
              </>
            )}
          </View>
        </View>
      )}

      {/* ── Mock: question palette ─────────────────────────────── */}
      <Modal visible={paletteOpen} transparent animationType="slide" onRequestClose={() => setPaletteOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setPaletteOpen(false)} />
        <View style={[s.sheet, { backgroundColor: t.card, paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={s.sheetHandle} />
          <Text style={[s.sheetTitle, { color: t.text }]}>{answeredCount} of {total} answered</Text>
          <View style={s.legend}>
            <Legend color={info.color} label="Answered" />
            <Legend color="#d97706" label="Marked" />
            <Legend color={t.border} label="Not answered" />
          </View>
          <ScrollView style={{ maxHeight: 320 }} contentContainerStyle={s.palette}>
            {questions.map((x, i) => {
              const done = !!answers[x.id];
              const mk = marked.has(x.id);
              const bg = mk ? '#d97706' : done ? info.color : 'transparent';
              return (
                <Pressable key={x.id} onPress={() => { setIdx(i); setPaletteOpen(false); }}
                  style={[s.cell, { backgroundColor: bg, borderColor: i === idx ? t.text : mk || done ? bg : t.border, borderWidth: i === idx ? 2 : 1 }]}>
                  <Text style={{ color: mk || done ? '#ffffff' : t.text, fontWeight: '700' }}>{i + 1}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <BigButton label="Submit test" color={info.color} onPress={confirmSubmit} icon="check" />
        </View>
      </Modal>
    </View>
  );
}

// ── Pieces ───────────────────────────────────────────────────────────────

function OptionRow({ letter, text, state, accent, onPress, disabled }: {
  letter: string; text: string; state: 'idle' | 'picked' | 'correct' | 'wrong' | 'dim'; accent: string; onPress: () => void; disabled: boolean;
}) {
  const t = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (state === 'correct') {
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.03, duration: 120, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    } else if (state === 'wrong') {
      shake.setValue(0);
      Animated.timing(shake, { toValue: 1, duration: 380, easing: Easing.linear, useNativeDriver: true }).start();
    }
  }, [state, scale, shake]);

  const colors = {
    idle: { bg: t.card, border: t.border, badge: t.chip, badgeText: t.text, text: t.text },
    picked: { bg: t.card, border: accent, badge: accent, badgeText: '#ffffff', text: t.text },
    correct: { bg: 'rgba(5,150,105,0.10)', border: GREEN, badge: GREEN, badgeText: '#ffffff', text: t.text },
    wrong: { bg: 'rgba(220,38,38,0.08)', border: RED, badge: RED, badgeText: '#ffffff', text: t.text },
    dim: { bg: t.card, border: t.border, badge: t.chip, badgeText: t.muted, text: t.muted },
  }[state];

  return (
    <Animated.View style={{ transform: [{ scale }, { translateX: shake.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: [0, -8, 8, -6, 4, 0] }) }] }}>
      <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
        onPressIn={() => !disabled && Animated.timing(scale, { toValue: 0.98, duration: 80, useNativeDriver: true }).start()}
        onPressOut={() => !disabled && Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }).start()}
        style={[s.option, { backgroundColor: colors.bg, borderColor: colors.border, borderWidth: state === 'idle' || state === 'dim' ? 1 : 2 }]}>
        <View style={[s.badge, { backgroundColor: colors.badge }]}>
          {state === 'correct' ? <Icon name="check" size={16} color="#ffffff" />
            : state === 'wrong' ? <Icon name="close" size={16} color="#ffffff" />
              : <Text style={{ color: colors.badgeText, fontWeight: '800' }}>{letter}</Text>}
        </View>
        <Text style={[s.optionText, { color: colors.text }]}>{text}</Text>
      </Pressable>
    </Animated.View>
  );
}

function BigButton({ label, color, onPress, icon }: { label: string; color: string; onPress: () => void; icon?: 'arrow' | 'check' | 'refresh' }) {
  return (
    <Pressable onPress={onPress} style={[s.big, { backgroundColor: color }]} accessibilityRole="button">
      <Text style={s.bigText}>{label}</Text>
      {icon && <Icon name={icon} size={18} color="#ffffff" />}
    </Pressable>
  );
}

function SmallButton({ label, onPress, outline }: { label: string; onPress: () => void; outline?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={[s.small, outline ? { borderColor: t.border, borderWidth: 1 } : { backgroundColor: Brand.purple }]}>
      <Text style={{ color: outline ? t.text : '#ffffff', fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: color }} />
      <Text style={{ color: t.muted, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

// ── Result ───────────────────────────────────────────────────────────────

function Result({ questions, answers, mode, elapsed, bestStreak, subjectName, onRetry, onDone }: {
  questions: Question[]; answers: Record<string, string | null>; mode: Mode; elapsed: number; bestStreak: number;
  subjectName: string; onRetry: () => void; onDone: () => void;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const info = MODES[mode];
  const [review, setReview] = useState<'all' | 'wrong' | null>(null);

  const rows = questions.map((q) => {
    const a = answers[q.id];
    const correctOpt = q.options.find((o) => o.correct);
    const status: 'correct' | 'wrong' | 'skipped' = !a ? 'skipped' : a === correctOpt?.id ? 'correct' : 'wrong';
    return { q, a, correctOpt, status };
  });
  const correct = rows.filter((r) => r.status === 'correct').length;
  const wrong = rows.filter((r) => r.status === 'wrong').length;
  const skipped = rows.length - correct - wrong;
  const pct = rows.length ? Math.round((correct / rows.length) * 100) : 0;
  const verdict = pct >= 80 ? 'Outstanding!' : pct >= 60 ? 'Great work!' : pct >= 40 ? 'Good effort!' : 'Keep practising!';
  const tone = pct >= 60 ? GREEN : pct >= 40 ? '#d97706' : RED;

  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(pop, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start(); }, [pop]);

  const shown = review === 'wrong' ? rows.filter((r) => r.status !== 'correct') : rows;

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxxl }}>
        <View style={[s.resultHead, { backgroundImage: t.hero, backgroundColor: t.heroBg, borderColor: t.heroBorder, borderWidth: t.dark ? 1 : 0, borderTopWidth: 0, paddingTop: insets.top + HeaderTopGap }]}>
          <Text style={s.resultSub}>{info.title} · {subjectName}</Text>
          <Animated.View style={[s.ring, { borderColor: tone, transform: [{ scale: pop }] }]}>
            <Text style={s.ringPct}>{pct}%</Text>
            <Text style={s.ringLabel}>{correct}/{rows.length}</Text>
          </Animated.View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name={pct >= 60 ? 'trophy' : 'target'} size={22} color="#fde68a" />
            <Text style={s.verdict}>{verdict}</Text>
          </View>
        </View>

        <View style={s.resultBody}>
          <View style={s.statGrid}>
            <StatBox icon="correct" color={GREEN} value={correct} label="Correct" />
            <StatBox icon="cancel" color={RED} value={wrong} label="Wrong" />
            <StatBox icon="schedule" color={t.muted} value={skipped} label="Skipped" />
            <StatBox icon={mode === 'drill' ? 'fire' : 'timer'} color={mode === 'drill' ? '#ea580c' : Brand.purple}
              value={mode === 'drill' ? bestStreak : clock(elapsed)} label={mode === 'drill' ? 'Best streak' : 'Time'} />
          </View>

          <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg }}>
            <View style={{ flex: 1 }}><BigButton label="Try again" color={info.color} onPress={onRetry} icon="refresh" /></View>
            <Pressable onPress={onDone} style={[s.big, { flex: 1, backgroundColor: t.card, borderColor: t.border, borderWidth: 1 }]}>
              <Text style={[s.bigText, { color: t.text }]}>Done</Text>
            </Pressable>
          </View>

          <View style={[s.reviewTabs, { backgroundColor: t.chip }]}>
            {([['all', 'Review all'], ['wrong', `Mistakes (${wrong + skipped})`]] as const).map(([id, label]) => (
              <Pressable key={id} onPress={() => setReview(review === id ? null : id)}
                style={[s.reviewTab, review === id && { backgroundColor: t.card }]}>
                <Text style={{ color: review === id ? t.text : t.muted, fontWeight: '700', fontSize: 13.5 }}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {review && shown.length === 0 && (
            <Text style={{ color: t.muted, textAlign: 'center', marginTop: Spacing.lg }}>No mistakes. Perfect score!</Text>
          )}
          {review && shown.map(({ q, a, correctOpt, status }) => (
            <View key={q.id} style={[s.reviewCard, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <Icon name={status === 'correct' ? 'correct' : status === 'wrong' ? 'cancel' : 'schedule'} size={18}
                  color={status === 'correct' ? GREEN : status === 'wrong' ? RED : t.muted} />
                <Text style={{ color: t.text, fontWeight: '700', fontSize: 14.5, flex: 1, lineHeight: 20 }}>
                  {questions.indexOf(q) + 1}. {plain(q.text)}
                </Text>
              </View>
              {status === 'wrong' && (
                <Text style={{ color: RED, fontSize: 13.5 }}>Your answer: {plain(q.options.find((o) => o.id === a)?.text || '')}</Text>
              )}
              {status === 'skipped' && <Text style={{ color: t.muted, fontSize: 13.5 }}>Not answered</Text>}
              <Text style={{ color: GREEN, fontSize: 13.5, fontWeight: '700' }}>Correct: {plain(correctOpt?.text || '')}</Text>
              {q.explanation && <Text style={{ color: t.body, fontSize: 13.5, lineHeight: 20 }}>{plain(q.explanation)}</Text>}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function StatBox({ icon, color, value, label }: { icon: 'correct' | 'cancel' | 'schedule' | 'fire' | 'timer'; color: string; value: number | string; label: string }) {
  const t = useTheme();
  return (
    <View style={[s.statBox, { backgroundColor: t.card, borderColor: t.border }]}>
      <Icon name={icon} size={20} color={color} />
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: t.muted, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.sm },
  loadingIcon: { width: 68, height: 68, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  loadingTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center' },

  top: { borderBottomWidth: 1, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  topMode: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  topCount: { fontSize: 15, fontWeight: '700' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.full, paddingHorizontal: 10, height: 32, minWidth: 64, justifyContent: 'center' },
  pillText: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', marginTop: Spacing.md, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  fill: { height: 6, width: '100%', borderRadius: 3, transformOrigin: 'left' },
  streakLine: { color: '#ea580c', fontWeight: '800', fontSize: 12, textAlign: 'center', marginTop: 6 },

  body: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg },
  qMeta: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.sm, minHeight: 16 },
  diff: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  question: { fontSize: 19, fontWeight: '700', lineHeight: 27 },
  option: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, padding: Spacing.md, minHeight: 58 },
  badge: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  optionText: { flex: 1, fontSize: 15.5, lineHeight: 22, fontWeight: '500' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: Radius.md, padding: Spacing.md, marginTop: Spacing.lg },
  toastText: { fontWeight: '800', fontSize: 14.5, flex: 1 },
  explain: { borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.lg, marginTop: Spacing.md, gap: Spacing.sm },

  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 1, paddingTop: Spacing.md },
  bottomRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg },
  navBtn: { width: 48, height: 48, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  big: { flex: 1, height: 50, borderRadius: Radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  bigText: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  small: { borderRadius: Radius.full, paddingHorizontal: Spacing.lg, height: 40, alignItems: 'center', justifyContent: 'center' },

  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, gap: Spacing.md },
  sheetHandle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(148,163,184,0.6)' },
  sheetTitle: { fontSize: 17, fontWeight: '800' },
  legend: { flexDirection: 'row', gap: Spacing.lg, flexWrap: 'wrap' },
  palette: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, paddingVertical: Spacing.xs },
  cell: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  resultHead: {
    alignItems: 'center', gap: Spacing.md,
    paddingBottom: Spacing.xxl, borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  resultSub: { color: '#ddd6fe', fontSize: 13, fontWeight: '700' },
  ring: { width: 150, height: 150, borderRadius: 75, borderWidth: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  ringPct: { color: '#ffffff', fontSize: 38, fontWeight: '900' },
  ringLabel: { color: '#e9d5ff', fontSize: 14, fontWeight: '700' },
  verdict: { color: '#ffffff', fontSize: 22, fontWeight: '800' },
  resultBody: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  statBox: { flexBasis: '47%', flexGrow: 1, borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center', gap: 2 },
  reviewTabs: { flexDirection: 'row', borderRadius: Radius.md, padding: 4, marginTop: Spacing.xl, marginBottom: Spacing.sm },
  reviewTab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: Radius.sm },
  reviewCard: { borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.md, gap: 6, marginTop: Spacing.sm },
});
