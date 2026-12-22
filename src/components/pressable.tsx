import { Pressable as RNPressable, type GestureResponderEvent, type PressableProps } from 'react-native';

import { playTap } from '@/lib/tap-sound';

/**
 * Same as React Native's Pressable, plus the app's soft tap sound on every press.
 * Android's own system click is turned off so the two never play together.
 * Pass `silent` for a press that should not click.
 */
export function Pressable({ onPress, silent, ...rest }: PressableProps & { silent?: boolean; ref?: React.Ref<React.ComponentRef<typeof RNPressable>> }) {
  const handle = onPress
    ? (e: GestureResponderEvent) => {
        if (!silent && !rest.disabled) playTap();
        onPress(e);
      }
    : undefined;
  return <RNPressable android_disableSound {...rest} onPress={handle} />;
}
