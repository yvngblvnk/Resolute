import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { api } from './api';

const light = { bg: '#8C9FBD', card: '#A3B4CF', text: '#000521', muted: '#14244A', line: '#6D83A8', hero: '#0E4EB2', onHero: '#FFFFFF', clock: '#0E4EB2', clockLine: '#020C47', fill: '#020C47' };
const dark = { bg: '#000521', card: '#020C47', text: '#FFFFFF', muted: '#8FB4E8', line: '#011F65', hero: '#0E4EB2', onHero: '#FFFFFF', clock: '#020C47', clockLine: '#011F65', fill: '#2078CF' };

const make = c => StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.bg },
  body: { padding: 16, gap: 12, paddingBottom: 32 },
  title: { fontSize: 34, fontWeight: '300', color: c.text, textTransform: 'capitalize' },
  bold: { fontSize: 17, fontWeight: '600', color: c.text, textTransform: 'capitalize' },
  text: { color: c.text, fontSize: 16, lineHeight: 23 },
  muted: { color: c.muted },
  error: { color: c.text, fontWeight: '700' },
  card: { backgroundColor: c.card, borderRadius: 28, borderWidth: 1, borderColor: c.line, padding: 20, gap: 10 },
  button: { backgroundColor: c.hero, borderRadius: 30, padding: 15, alignItems: 'center' },
  light: { backgroundColor: c.card, borderWidth: 1, borderColor: c.line },
  buttonText: { color: c.onHero, fontWeight: '600', textTransform: 'capitalize' },
  input: { backgroundColor: c.card, color: c.text, borderRadius: 18, borderWidth: 1, borderColor: c.line, padding: 15 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { flex: 1, height: 6, backgroundColor: c.line, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: c.fill },
  timeBox: { alignSelf: 'flex-start', backgroundColor: c.clock, borderWidth: 2, borderBottomWidth: 0, borderColor: c.clockLine, marginBottom: -2, zIndex: 1, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 24, paddingTop: 10 },
  time: { color: c.onHero, fontSize: 64, fontWeight: '300', fontVariant: ['tabular-nums'] },
  dateBox: { backgroundColor: c.clock, borderWidth: 2, borderColor: c.clockLine, borderTopRightRadius: 32, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, padding: 22 },
  date: { color: c.onHero, fontSize: 18, fontWeight: '500' },
  iconButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginBottom: 10, padding: 8, borderRadius: 40, backgroundColor: c.card, borderWidth: 1, borderColor: c.line },
  popup: { position: 'absolute', bottom: 96, left: 16, minWidth: 230, backgroundColor: c.card, borderRadius: 24, borderWidth: 1, borderColor: c.line, padding: 8 },
  dot: { width: 2, flex: 1, backgroundColor: '#2078CF' },
});

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Tap({ style, onPress, children, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = v => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40 }).start();
  return (
    <AnimatedPressable {...rest} onPress={onPress} disabled={rest.disabled || !onPress}
      onPressIn={() => to(0.96)} onPressOut={() => to(1)}
      style={[style, { transform: [{ scale }] }]}>
      {children}
    </AnimatedPressable>
  );
}

export function FadeIn({ children, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 350, useNativeDriver: true }).start(); }, [v]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

const Theme = createContext(null);
export const useTheme = () => useContext(Theme);

export function ThemeProvider({ children }) {
  const [isDark, setDark] = useState(true);
  useEffect(() => { SecureStore.getItemAsync('theme').then(t => t && setDark(t === 'dark')).catch(() => {}); }, []);
  const toggle = () => {
    setDark(!isDark);
    SecureStore.setItemAsync('theme', isDark ? 'light' : 'dark').catch(() => {});
  };
  const c = isDark ? dark : light;
  return <Theme.Provider value={{ s: make(c), c, isDark, toggle }}>{children}</Theme.Provider>;
}

export function useData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    setError('');
    return api(path).then(setData).catch(e => setError(e.message));
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}

export function Status({ data, error, reload }) {
  const { s } = useTheme();
  if (error) return <><Text style={s.error}>{error}</Text><Button title="Try again" onPress={reload} /></>;
  if (!data) return <><ActivityIndicator color="#2078CF" /><Text style={s.muted}>Loading (the server may be waking up)</Text></>;
  return null;
}

export function Button({ title, onPress, light, disabled }) {
  const { s, c } = useTheme();
  return (
    <Tap onPress={onPress} disabled={disabled} style={[s.button, light && s.light, disabled && { opacity: 0.4 }]}>
      <Text style={[s.buttonText, light && { color: c.text }]}>{title}</Text>
    </Tap>
  );
}

export function Input(props) {
  const { s, c } = useTheme();
  return <TextInput placeholderTextColor={c.muted} {...props} style={s.input} />;
}

export function Card({ children, onPress, style }) {
  const { s } = useTheme();
  return <Tap style={[s.card, style]} onPress={onPress}>{children}</Tap>;
}

export function Bar({ value }) {
  const { s } = useTheme();
  const w = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(w, { toValue: value, duration: 700, useNativeDriver: false }).start(); }, [value, w]);
  return (
    <View style={s.row}>
      <View style={s.track}><Animated.View style={[s.fill, { width: w.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} /></View>
      <Text style={s.muted}>{value}%</Text>
    </View>
  );
}

export function IconButton({ name, label, onPress, size = 28 }) {
  const { s, c } = useTheme();
  return (
    <Tap style={s.iconButton} onPress={onPress} accessibilityLabel={label} hitSlop={8}>
      <Ionicons name={name} size={size} color={c.text} />
    </Tap>
  );
}
