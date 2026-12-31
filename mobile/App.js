import { useEffect, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { loadToken, logout } from './api';
import { BottomBar, Carousel, Entry, Home, Login, Menu } from './screens';
import { FadeIn, IconButton, ThemeProvider, useTheme } from './ui';

const home = { name: 'home' };

export default function App() {
  return <SafeAreaProvider><ThemeProvider><Main /></ThemeProvider></SafeAreaProvider>;
}

function Main() {
  const { s, isDark } = useTheme();
  const [signedIn, setSignedIn] = useState(null);
  const [stack, setStack] = useState([home]);
  const route = stack[stack.length - 1];
  const go = next => setStack([...stack, next]);
  const back = () => setStack(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));

  useEffect(() => { loadToken().then(t => setSignedIn(!!t)).catch(() => setSignedIn(false)); }, []);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length === 1) return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [stack]);

  if (signedIn === null) return null;
  const Screen = { home: Home, entry: Entry }[route.name];
  const onTab = tab => setStack(prev => [...prev.slice(0, -1), { name: 'tabs', tab }]);
  return (
    <SafeAreaView style={s.screen}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {signedIn && route.name === 'tabs'
          ? <Carousel tab={route.tab} go={go} back={back} onTab={onTab} />
          : signedIn && route.name === 'menu'
          ? <Menu go={go} back={back} />
          : <ScrollView key={`${signedIn}-${JSON.stringify(route)}`} contentContainerStyle={[s.body, (!signedIn || route.name === 'home') && { flexGrow: 1 }]}
              keyboardShouldPersistTaps="handled">
              <FadeIn style={[{ gap: 12 }, (!signedIn || route.name === 'home') && { flexGrow: 1, justifyContent: 'center' }]}>
              {!signedIn ? <Login done={() => setSignedIn(true)} /> : <>
                {stack.length > 1 && <IconButton name="chevron-back" label="Back" onPress={back} />}
                <Screen {...route} go={go} back={back} />
                </>}
              </FadeIn>
            </ScrollView>}
        {signedIn && route.name === 'home' && <BottomBar go={go} onSignOut={() => logout().then(() => setSignedIn(false))} />}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
