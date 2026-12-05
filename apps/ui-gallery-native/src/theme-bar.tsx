import { Pressable, StyleSheet, Text, View } from 'react-native';
import { accents, modesOf, presets, type ThemeChoice } from '@motion-ui/tokens';
import { useTheme } from '@motion-ui/native';

type Props = {
  choice: ThemeChoice;
  onChange: (next: ThemeChoice) => void;
  count: number;
  total: number;
};

export function ThemeBar({ choice, onChange, count, total }: Props) {
  const { color, font, radius } = useTheme();
  const modes = modesOf(choice.preset);
  const set = (patch: Partial<ThemeChoice>) => onChange({ ...choice, ...patch });
  const pill = {
    borderRadius: radius.pill,
    backgroundColor: color.surface,
    borderColor: color.hair,
  };

  return (
    <View style={[styles.bar, { backgroundColor: color.canvas, borderColor: color.hair }]}>
      <View style={styles.title}>
        <Text
          style={{
            color: color.ink,
            fontFamily: font.sans.family,
            fontSize: 15,
            fontWeight: '600',
          }}
        >
          motion-ui · Expo
        </Text>
        <Text style={{ color: color.inkSoft, fontFamily: font.mono.family, fontSize: 12 }}>
          {count} native of {total}
        </Text>
      </View>
      <View style={styles.controls}>
        <View accessibilityRole="radiogroup" style={[styles.group, pill]}>
          {presets.map((p) => {
            const active = choice.preset === p.id;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => {
                  const available = modesOf(p.id);
                  set({
                    preset: p.id,
                    mode: available.includes(choice.mode) ? choice.mode : (available[0] ?? 'light'),
                  });
                }}
                style={[
                  styles.segment,
                  { borderRadius: radius.pill },
                  active && { backgroundColor: color.ink },
                ]}
              >
                <Text
                  style={{
                    color: active ? color.surface : color.inkSoft,
                    fontFamily: font.sans.family,
                    fontSize: 13,
                  }}
                >
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {choice.preset === 'neutral' && (
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Accent"
            style={[styles.group, pill]}
          >
            {accents.map((a) => {
              const active = choice.accent === a.id;
              return (
                <Pressable
                  key={a.id}
                  accessibilityRole="radio"
                  accessibilityLabel={a.label}
                  accessibilityState={{ checked: active }}
                  onPress={() => set({ accent: a.id })}
                  style={[
                    styles.swatchHit,
                    { borderRadius: radius.pill, borderColor: active ? color.ink : 'transparent' },
                  ]}
                >
                  <View
                    style={[
                      styles.swatch,
                      { borderRadius: radius.pill, backgroundColor: a.accent ?? color.ink },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        )}
        {modes.length > 1 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              choice.mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            onPress={() => set({ mode: choice.mode === 'dark' ? 'light' : 'dark' })}
            style={[styles.group, styles.segment, pill]}
          >
            <Text style={{ color: color.ink, fontFamily: font.sans.family, fontSize: 13 }}>
              {choice.mode === 'dark' ? 'Dark' : 'Light'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  group: { flexDirection: 'row', borderWidth: 1, padding: 3 },
  segment: { height: 34, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  swatchHit: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  swatch: { width: 16, height: 16 },
});
