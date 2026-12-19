// TestGenius brand — the same colours as the website (testgenius.pk), so app and site look alike.
import { Platform } from 'react-native';

export const Brand = {
  navy: '#1e3a5f',
  indigo: '#2b2f77',
  purple: '#7c3aed',
  purpleSoft: '#a78bfa',
  emerald: '#10b981',
  whatsapp: '#25D366',
  // Website hero / CTA gradient (navy → indigo → purple). Native CSS gradients: no extra library needed.
  heroGradient: 'linear-gradient(135deg, #1e3a5f 0%, #2b2f77 55%, #7c3aed 100%)',
  logoGradient: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)',
} as const;

export const Colors = {
  light: {
    text: '#1e3a5f',
    body: '#4b5563',
    muted: '#6b7280',
    background: '#f8fafc',
    card: '#ffffff',
    border: '#eef0f4',
    chip: '#f3e8ff',
    chipText: '#7c3aed',
    tabBar: '#ffffff',
    // Header / hero areas: the website's navy → indigo → purple gradient.
    hero: 'linear-gradient(135deg, #1e3a5f 0%, #2b2f77 55%, #7c3aed 100%)',
    heroBg: '#1e3a5f',
    heroGlow: 'rgba(255,255,255,0.08)',
    heroBorder: 'transparent',
    headerBar: '#1e3a5f',
  },
  dark: {
    text: '#ffffff',
    body: '#d1d5db',
    muted: '#9ca3af',
    background: '#0f172a',
    card: '#1e293b',
    border: '#334155',
    chip: 'rgba(124,58,237,0.2)',
    chipText: '#c4b5fd',
    tabBar: '#0a0f1e',
    // Dark mode follows the website's dark theme: near-black navy (#0a0f1e nav, #0f172a page)
    // with only a soft purple tint, not the bright light-mode gradient.
    hero: 'linear-gradient(160deg, #0a0f1e 0%, #111d35 65%, #1e1b4b 100%)',
    heroBg: '#0a0f1e',
    heroGlow: 'rgba(124,58,237,0.16)',
    heroBorder: 'rgba(255,255,255,0.07)',
    headerBar: '#0a0f1e',
  },
} as const;

export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];

export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
// Breathing room between the status bar (safe area) and the first thing in every header.
export const HeaderTopGap = 20;

export const Radius = { sm: 10, md: 14, lg: 18, xl: 24, full: 999 } as const;

// Content never stretches too wide on tablets / foldables.
export const MaxContentWidth = 720;

export const Fonts = Platform.select({ ios: { sans: 'System' }, default: { sans: 'sans-serif' } });

export const SITE_URL = 'https://testgenius.pk';
export const CONTACT = {
  email: 'support@testgenius.pk',
  phone: '+92 300 4439221',
  whatsappNumber: '923004439221',
  whatsappChannel: 'https://whatsapp.com/channel/0029Vb9Qu1I5kg7CRDqP2h1i',
  facebook: 'https://www.facebook.com/share/1DzBM2UJ1R/',
  instagram: 'https://www.instagram.com/testgenius.pk',
} as const;
