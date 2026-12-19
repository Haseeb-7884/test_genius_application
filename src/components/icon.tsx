import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';

// One icon set for the whole app: Apple SF Symbols on iOS, Google Material Symbols on Android.
// Both are rendered by the system or a single font, so icons add almost nothing to the app size.
const ICONS = {
  home: ['house.fill', 'home'],
  info: ['info.circle', 'info'],
  mail: ['envelope', 'mail'],
  more: ['ellipsis.circle', 'menu'],
  school: ['graduationcap.fill', 'school'],
  quiz: ['questionmark.circle', 'quiz'],
  article: ['doc.text', 'article'],
  work: ['briefcase', 'work'],
  bolt: ['bolt.fill', 'bolt'],
  verified: ['checkmark.seal', 'verified_user'],
  shield: ['shield', 'shield'],
  policy: ['lock.shield', 'policy'],
  terms: ['doc.plaintext', 'description'],
  disclaimer: ['exclamationmark.triangle', 'report'],
  gavel: ['building.columns', 'gavel'],
  call: ['phone', 'call'],
  chat: ['message', 'chat'],
  campaign: ['megaphone', 'campaign'],
  public: ['globe', 'public'],
  group: ['person.2', 'group'],
  lightbulb: ['lightbulb', 'lightbulb'],
  flag: ['flag', 'flag'],
  support: ['questionmark.bubble', 'support_agent'],
  heart: ['heart', 'favorite'],
  phone: ['iphone', 'phone_android'],
  chevron: ['chevron.right', 'chevron_right'],
  external: ['arrow.up.right.square', 'open_in_new'],
  arrow: ['arrow.right', 'arrow_forward'],
  check: ['checkmark.circle', 'check_circle'],
  sparkles: ['sparkles', 'auto_awesome'],
  search: ['magnifyingglass', 'search'],
  schedule: ['clock', 'schedule'],
  trending: ['chart.line.uptrend.xyaxis', 'trending_up'],
  book: ['book', 'menu_book'],
  grid: ['square.grid.2x2', 'grid_view'],
  calendar: ['calendar', 'calendar_today'],
  fire: ['flame', 'local_fire_department'],
  category: ['square.stack.3d.up', 'category'],
  close: ['xmark', 'close'],
  timer: ['timer', 'timer'],
  cancel: ['xmark.circle.fill', 'cancel'],
  correct: ['checkmark.circle.fill', 'check_circle'],
  refresh: ['arrow.clockwise', 'refresh'],
  star: ['star.fill', 'star'],
  trophy: ['trophy.fill', 'emoji_events'],
  list: ['list.bullet', 'list'],
  bookmark: ['bookmark.fill', 'bookmark'],
  bookmarkOutline: ['bookmark', 'bookmark_border'],
  back: ['chevron.left', 'chevron_left'],
  play: ['play.fill', 'play_arrow'],
  shuffle: ['shuffle', 'shuffle'],
  target: ['scope', 'target'],
  speed: ['speedometer', 'speed'],
  celebrate: ['party.popper', 'celebration'],
  brain: ['brain.head.profile', 'psychology'],
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color: ColorValue }) {
  const [ios, android] = ICONS[name];
  return <SymbolView name={{ ios, android, web: android }} size={size} tintColor={color} />;
}

/** The same pair of names for the native tab bar (iOS `sf`, Android `md`). */
export const tabIcon = (name: IconName) => ({ sf: ICONS[name][0], md: ICONS[name][1] });
