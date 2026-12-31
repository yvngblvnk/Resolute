import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, Switch, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, login } from './api';
import { Bar, Button, Card, IconButton, Input, Status, Tap, useData, useTheme } from './ui';

export function Login({ done }) {
  const { s } = useTheme();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { await login(user.trim(), pass); done(); }
    catch (e) { Alert.alert('Login failed', e.message); setBusy(false); }
  };
  return <>
    <Text style={[s.title, { textAlign: 'center', fontSize: 44, marginBottom: 20 }]}>Resolute</Text>
    <Input placeholder="Username" value={user} onChangeText={setUser} autoCapitalize="none" />
    <Input placeholder="Password" value={pass} onChangeText={setPass} secureTextEntry />
    <Button title={busy ? 'Signing in...' : 'Sign in'} onPress={submit} disabled={busy} />
  </>;
}

export const TABS = ['goals', 'projects', 'skills', 'achievements', 'workouts', 'finances', 'christianity', 'restoration'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const two = n => String(n).padStart(2, '0');

function Clock() {
  const { s } = useTheme();
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return (
    <View>
      <View style={s.timeBox}><Text style={s.time}>{two(now.getHours())}:{two(now.getMinutes())}</Text></View>
      <View style={s.dateBox}><Text style={s.date}>{DAYS[now.getDay()]}, {now.getDate()} {MONTHS[now.getMonth()]} {now.getFullYear()}</Text></View>
    </View>
  );
}

const plain = text => text
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/^\s*([-*•]|#+)\s+/gm, '')
  .replace(/[*_`#]/g, '')
  .trim();

// Picks the most natural English voice installed on the phone
async function bestVoice() {
  const voices = (await Speech.getAvailableVoicesAsync()).filter(v => v.language?.startsWith('en'));
  const score = v => (v.quality === 'Enhanced' ? 4 : 0) + (v.identifier.includes('network') ? 2 : 0) + (/en[-_]GB/.test(v.language) ? 1 : 0);
  return voices.sort((a, b) => score(b) - score(a))[0]?.identifier;
}

function Report({ text }) {
  const { s } = useTheme();
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const clean = plain(text);
  useEffect(() => () => { Speech.stop(); }, []);
  const toggle = async () => {
    if (speaking) { Speech.stop(); setSpeaking(false); return; }
    setSpeaking(true);
    const end = () => setSpeaking(false);
    const voice = await bestVoice().catch(() => undefined);
    Speech.speak(clean.replace(/([^.!?:])\n+/g, '$1. '), { voice, rate: 0.95, onDone: end, onStopped: end, onError: end });
  };
  return (
    <View style={[s.card, { height: open ? 420 : 190 }]}>
      <Pressable style={s.between} onPress={() => setOpen(!open)} accessibilityLabel="Expand or shrink report">
        <Text style={s.bold}>This week</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={s.muted.color} />
      </Pressable>
      {open
        ? <ScrollView nestedScrollEnabled style={{ flex: 1 }}><Text style={s.text}>{clean}</Text></ScrollView>
        : <Pressable style={{ flex: 1 }} onPress={() => setOpen(true)}><Text style={s.text} numberOfLines={3}>{clean}</Text></Pressable>}
      <View style={{ alignSelf: 'flex-end' }}>
        <IconButton name={speaking ? 'stop-circle-outline' : 'volume-medium-outline'} label="Read aloud" onPress={toggle} />
      </View>
    </View>
  );
}

export function Home() {
  const q = useData('home/');
  return <>
    <Clock />
    <View style={{ height: 24 }} />
    <Status {...q} />
    {q.data && <Report text={q.data.report?.content ?? 'Your first write-up arrives on Saturday night.'} />}
  </>;
}

export function BottomBar({ go, onSignOut }) {
  const { s, c, isDark, toggle } = useTheme();
  const [menu, setMenu] = useState(false);
  const [routine, setRoutine] = useState(false);
  const options = [
    ['grid-outline', 'Tabs', () => go({ name: 'menu' })],
    [isDark ? 'sunny-outline' : 'moon-outline', isDark ? 'Light mode' : 'Dark mode', toggle],
    ['time-outline', 'Daily routine', () => setRoutine(true)],
  ];
  const signOut = () => Alert.alert('Sign out?', '', [{ text: 'Cancel' }, { text: 'Sign out', style: 'destructive', onPress: onSignOut }]);
  return <>
    <View style={s.bar}>
      <IconButton name="menu" label="Menu" onPress={() => setMenu(true)} />
      <IconButton name="log-out-outline" label="Sign out" onPress={signOut} size={24} />
    </View>
    <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} onPress={() => setMenu(false)}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={s.popup}>
            {options.map(([icon, label, action]) =>
              <Pressable key={label} style={[s.row, { padding: 14 }]} onPress={() => { setMenu(false); action(); }}>
                <Ionicons name={icon} size={22} color={c.text} />
                <Text style={[s.text, { flex: 1 }]}>{label}</Text>
                <Ionicons name="chevron-forward" size={18} color={c.muted} />
              </Pressable>)}
          </View>
        </SafeAreaView>
      </Pressable>
    </Modal>
    <Modal visible={routine} animationType="slide" onRequestClose={() => setRoutine(false)}>
      <SafeAreaView style={s.screen}>
        <ScrollView contentContainerStyle={s.body}>
          <IconButton name="chevron-back" label="Back" onPress={() => setRoutine(false)} />
          <Routine />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  </>;
}

const ICONS = ['flag', 'briefcase', 'bulb', 'trophy', 'barbell', 'wallet', 'book', 'leaf'];

export function Menu({ go, back }) {
  const { s } = useTheme();
  const q = useData('home/');
  return (
    <View style={[s.body, { flex: 1 }]}>
      <IconButton name="chevron-back" label="Back" onPress={back} />
      <Status {...q} />
      {q.data && [0, 2, 4, 6].map(i =>
        <View key={i} style={{ flex: 1, flexDirection: 'row', gap: 12 }}>
          {TABS.slice(i, i + 2).map(tab =>
            <Card key={tab} style={{ flex: 1, justifyContent: 'space-between' }} onPress={() => go({ name: 'tabs', tab })}>
              <Ionicons name={`${ICONS[TABS.indexOf(tab)]}-outline`} size={26} color={s.text.color} />
              <Text style={s.bold} numberOfLines={1} adjustsFontSizeToFit>{tab}</Text>
              <Bar value={q.data.tabs[tab]} />
            </Card>)}
        </View>)}
    </View>
  );
}

export function Carousel({ tab, go, back, onTab }) {
  const { s } = useTheme();
  const { width } = useWindowDimensions();
  const list = useRef(null);
  const index = TABS.indexOf(tab);
  return <>
    <View style={[s.body, s.between]}>
      <IconButton name="chevron-back" label="Back" onPress={back} />
      <Text style={s.muted}>swipe  {index + 1} / {TABS.length}</Text>
    </View>
    <FlatList ref={list} data={TABS} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
      keyExtractor={t => t} initialScrollIndex={index}
      getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
      onMomentumScrollEnd={e => onTab(TABS[Math.round(e.nativeEvent.contentOffset.x / width)])}
      renderItem={({ item }) =>
        <ScrollView style={{ width }} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
          <Tab tab={item} go={go} />
        </ScrollView>} />
  </>;
}

export function Tab({ tab, go }) {
  const { s } = useTheme();
  const q = useData(`entries/?tab=${tab}`);
  const empty = { title: '', details: '', target: '100', unit: tab === 'restoration' ? 'days' : '%' };
  const [form, setForm] = useState(empty);
  const set = key => v => setForm({ ...form, [key]: v });
  const add = async () => {
    try { await api('entries/', 'POST', { ...form, tab }); setForm(empty); q.reload(); }
    catch (e) { Alert.alert('Could not add', e.message); }
  };
  return <>
    <Text style={s.title}>{tab}</Text>
    <Status {...q} />
    {q.data?.length > 0 && <Card>
      {q.data.map((e, i) =>
        <Tap key={e.id} onPress={() => go({ name: 'entry', id: e.id, tab })}
          style={[{ gap: 8, paddingVertical: 6 }, i > 0 && { borderTopWidth: 1, borderColor: s.card.borderColor, paddingTop: 14 }]}>
          <View style={s.between}>
            <Text style={s.bold}>{e.title}</Text>
            <Ionicons name="chevron-forward" size={18} color={s.muted.color} />
          </View>
          <Bar value={e.progress} />
        </Tap>)}
    </Card>}
    <Text style={s.bold}>New entry</Text>
    <Input placeholder="Title" value={form.title} onChangeText={set('title')} />
    <Input placeholder="Details" value={form.details} onChangeText={set('details')} multiline />
    <Input placeholder="Target number" value={form.target} onChangeText={set('target')} keyboardType="numeric" />
    <Input placeholder="Unit (books, kwacha, days)" value={form.unit} onChangeText={set('unit')} />
    <Button title="Add" onPress={add} disabled={!form.title.trim()} />
  </>;
}

export function Entry({ id, back }) {
  const { s } = useTheme();
  const q = useData(`entries/${id}/`);
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState('');
  const [slip, setSlip] = useState(false);
  const e = q.data;
  const save = async () => {
    try {
      await api('logs/', 'POST', { entry: id, note, amount: amount || 0, is_slip: slip });
      setNote(''); setAmount(''); setSlip(false); q.reload();
    } catch (err) { Alert.alert('Could not save', err.message); }
  };
  const remove = () => Alert.alert('Delete entry?', 'Its notes will be deleted too.', [
    { text: 'Cancel' },
    { text: 'Delete', style: 'destructive', onPress: () =>
      api(`entries/${id}/`, 'DELETE').then(back).catch(err => Alert.alert('Error', err.message)) },
  ]);
  if (!e) return <Status {...q} />;
  const restoring = e.tab === 'restoration';
  return <>
    <Text style={s.title}>{e.title}</Text>
    {!!e.details && <Text style={s.text}>{e.details}</Text>}
    <Bar value={e.progress} />
    <Text style={s.muted}>Target: {Number(e.target)} {e.unit}</Text>
    <Input placeholder="Add a note" value={note} onChangeText={setNote} multiline />
    {restoring
      ? <View style={s.row}><Switch value={slip} onValueChange={setSlip} /><Text style={s.text}>I slipped today</Text></View>
      : <Input placeholder={`Progress to add (${e.unit})`} value={amount} onChangeText={setAmount} keyboardType="numeric" />}
    <Button title="Save" onPress={save} disabled={!note.trim() && !amount && !slip} />
    {e.logs.map(l =>
      <Card key={l.id}>
        <Text style={s.muted}>{l.date}{Number(l.amount) ? `  +${Number(l.amount)}` : ''}{l.is_slip ? '  slip' : ''}</Text>
        {!!l.note && <Text style={s.text}>{l.note}</Text>}
      </Card>)}
    <Button title="Delete entry" light onPress={remove} />
  </>;
}

export function Routine() {
  const { s } = useTheme();
  const today = new Date().getDay();
  const [day, setDay] = useState(today === 0 ? 'sunday' : today === 6 ? 'saturday' : 'weekday');
  const q = useData(`routine/?day=${day}`);
  return <>
    <Text style={s.title}>Daily routine</Text>
    {['weekday', 'saturday', 'sunday'].map(d =>
      <Button key={d} title={d} light={d !== day} onPress={() => setDay(d)} />)}
    <Status {...q} />
    {q.data?.filter(b => b.day_type === day).map(b =>
      <View key={b.id} style={{ flexDirection: 'row', gap: 10 }}>
        <Text style={[s.bold, { width: 48, paddingTop: 16 }]}>{b.start_time ? b.start_time.slice(0, 5) : ''}</Text>
        <View style={s.dot} />
        <Card style={{ flex: 1 }}>
          <Text style={s.bold}>{b.activity}</Text>
          {!!b.end_time && <Text style={s.muted}>until {b.end_time.slice(0, 5)}</Text>}
          {!!b.details && <Text style={s.text}>{b.details}</Text>}
        </Card>
      </View>)}
  </>;
}
