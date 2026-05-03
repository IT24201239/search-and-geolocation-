// The app uses a single (light) palette in @/constants/Colors. This hook
// keeps the same signature as the Expo template version so existing
// ThemedText/ThemedView consumers compile, but it just resolves to the
// caller-supplied light color or a sensible default.
import { Colors } from '@/constants/theme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  fallbackKey: keyof typeof Colors = 'textPrimary',
): string {
  return props.light ?? (Colors[fallbackKey] as string);
}
