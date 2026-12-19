import type { IconName } from '@/components/icon';

// The three ways to attempt MCQs. Shared by the subject screen, the home screen and the quiz screen.
export type Mode = 'practice' | 'drill' | 'mock';

export interface ModeInfo {
  id: Mode; title: string; tagline: string; description: string; icon: IconName; color: string; soft: string;
}

export const MODES: Record<Mode, ModeInfo> = {
  practice: {
    id: 'practice', title: 'Practice', tagline: 'Learn at your pace',
    description: 'No timer. See the answer and explanation after every question.',
    icon: 'book', color: '#7c3aed', soft: 'rgba(124,58,237,0.12)',
  },
  drill: {
    id: 'drill', title: 'Drill', tagline: 'Quick, focused rounds',
    description: '10 fast questions at one level, 30 seconds each. Build a streak!',
    icon: 'bolt', color: '#ea580c', soft: 'rgba(234,88,12,0.12)',
  },
  mock: {
    id: 'mock', title: 'Mock test', tagline: 'Real exam feel',
    description: 'Timed test, answers shown at the end. Mark questions and jump between them.',
    icon: 'schedule', color: '#2563eb', soft: 'rgba(37,99,235,0.12)',
  },
};

export const MODE_LIST: ModeInfo[] = [MODES.practice, MODES.drill, MODES.mock];

// Session lengths the student can pick (plus a Custom value). Drill is always a short round.
export const PRACTICE_SIZES = [10, 20, 30, 50] as const;
export const MOCK_SIZES = [20, 30, 50, 100] as const;
export const PRACTICE_COUNT = 20;
export const MOCK_COUNT = 20;
export const CUSTOM_MIN = 5;
export const CUSTOM_MAX = 100; // keeps one session light for the phone and the server
export const CUSTOM_STEP = 5;
export const DRILL_COUNT = 10;
export const DRILL_SECONDS = 30;
// Like most Pakistani screening tests: about one minute per question.
export const MOCK_SECONDS_PER_QUESTION = 60;
