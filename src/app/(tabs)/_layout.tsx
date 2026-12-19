import { NativeTabs } from 'expo-router/native-tabs';

import { tabIcon } from '@/components/icon';
import { Brand } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Native bottom tabs (the phone's own tab bar): smooth, light, and they handle the bottom safe area.
// Each tab has its own stack, so the tab bar stays visible on every page except the quiz.
export default function TabLayout() {
  const t = useTheme();
  return (
    <NativeTabs
      backgroundColor={t.tabBar}
      indicatorColor={t.chip}
      tintColor={Brand.purple}
      labelStyle={{ default: { color: t.muted }, selected: { color: t.dark ? '#c4b5fd' : Brand.purple } }}>
      <NativeTabs.Trigger name="(home)" disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon {...tabIcon('home')} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(subjects)" disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Label>Subjects</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon {...tabIcon('grid')} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(more)" disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Label>More</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon {...tabIcon('more')} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
