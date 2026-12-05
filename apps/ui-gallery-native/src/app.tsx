import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { groups, resolveTheme, type Theme, type ThemeChoice } from '@motion-ui/tokens';
import { ThemeProvider, nativeRegistry, type NativeEntry } from '@motion-ui/native';
import { fontFiles } from './fonts';
import { ThemeBar } from './theme-bar';

const sections = groups
  .map((group) => ({ group, entries: nativeRegistry.filter((e) => e.group === group) }))
  .filter((s) => s.entries.length > 0);

const nativeCount = nativeRegistry.filter((e) => e.Component).length;

export function App() {
  const [fontsLoaded] = useFonts(fontFiles);
  const [choice, setChoice] = useState<ThemeChoice>({
    preset: 'network',
    mode: 'dark',
    accent: 'mono',
  });
  const theme = useMemo(() => resolveTheme(choice), [choice]);
  const { width } = useWindowDimensions();
  const columns = width >= 1200 ? 3 : width >= 760 ? 2 : 1;

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider theme={theme}>
          <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
          <SafeAreaView style={{ flex: 1, backgroundColor: theme.color.canvas }} edges={['top']}>
            <ThemeBar
              choice={choice}
              onChange={setChoice}
              count={nativeCount}
              total={nativeRegistry.length}
            />
            <ScrollView contentContainerStyle={styles.scroll}>
              <View style={styles.page}>
                {sections.map(({ group, entries }) => (
                  <View key={group} style={styles.section}>
                    <Text
                      style={[
                        styles.groupLabel,
                        { color: theme.color.inkSoft, fontFamily: theme.font.mono.family },
                      ]}
                    >
                      {group.toUpperCase()}
                    </Text>
                    <View style={styles.grid}>
                      {entries.map((entry) => (
                        <Card key={entry.id} entry={entry} theme={theme} columns={columns} />
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </SafeAreaView>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Card({ entry, theme, columns }: { entry: NativeEntry; theme: Theme; columns: number }) {
  const { Component } = entry;
  const { color, radius, font } = theme;
  return (
    <View
      testID={`card-${entry.id}`}
      style={[
        styles.card,
        {
          width: columns === 1 ? '100%' : `${100 / columns - 2}%`,
          backgroundColor: color.surface,
          borderColor: color.hair,
          borderRadius: radius.lg,
        },
      ]}
    >
      <View style={[styles.stage, { backgroundColor: color.raised, borderRadius: radius.md }]}>
        {Component ? (
          <Component />
        ) : (
          <View style={[styles.webOnly, { borderColor: color.hair, borderRadius: radius.pill }]}>
            <Text style={{ color: color.inkSoft, fontFamily: font.mono.family, fontSize: 12 }}>
              web only
            </Text>
          </View>
        )}
      </View>
      <View style={styles.caption}>
        <Text
          style={{
            color: color.ink,
            fontFamily: font.sans.family,
            fontSize: 15,
            fontWeight: '500',
          }}
        >
          {entry.title}
        </Text>
        <Text
          style={{
            color: color.inkSoft,
            fontFamily: font.sans.family,
            fontSize: 13,
            lineHeight: 19,
            marginTop: 2,
          }}
        >
          {entry.blurb}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 64 },
  page: { width: '100%', maxWidth: 1320, alignSelf: 'center', paddingHorizontal: 12 },
  section: { marginBottom: 28 },
  groupLabel: { fontSize: 12, letterSpacing: 1, marginBottom: 12, paddingHorizontal: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  card: { borderWidth: StyleSheet.hairlineWidth, padding: 6 },
  stage: {
    height: 288,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 16,
  },
  webOnly: { borderWidth: 1, paddingHorizontal: 10, paddingVertical: 4 },
  caption: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12 },
});
