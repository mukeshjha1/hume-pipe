import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getApiBase, getDefaultApiBase, setApiBase } from '../api';
import { colors } from '../theme';

export default function SettingsScreen({ navigation }) {
  const [url, setUrl] = useState(getApiBase());

  useEffect(() => {
    setUrl(getApiBase());
  }, []);

  async function save() {
    const saved = await setApiBase(url);
    Alert.alert('Saved', `API set to\n${saved}`, [
      { text: 'OK', onPress: () => navigation.navigate('Home') },
    ]);
  }

  async function useDefault() {
    const saved = await setApiBase(getDefaultApiBase());
    setUrl(saved);
    Alert.alert('Reset', `Using\n${saved}`);
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0f1311', '#1a221c']} style={StyleSheet.absoluteFill} />
      <View style={styles.box}>
        <Text style={styles.title}>API Server</Text>
        <Text style={styles.help}>
          Phone se backend connect karne ke liye PC ka Wi‑Fi IP likho. Example:
          {'\n'}http://192.168.1.3:4000/api
          {'\n\n'}
          PC pe backend chalna chahiye (`npm run dev` in backend). Phone + PC same Wi‑Fi pe hon.
        </Text>
        <Text style={styles.label}>API URL</Text>
        <TextInput
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="http://192.168.1.3:4000/api"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        <Pressable style={styles.btn} onPress={save}>
          <Text style={styles.btnTxt}>Save & continue</Text>
        </Pressable>
        <Pressable style={styles.ghost} onPress={useDefault}>
          <Text style={styles.ghostTxt}>Use build default</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: 20 },
  box: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.forest,
    padding: 16,
  },
  title: { color: colors.brass, fontSize: 22, fontWeight: '700', marginBottom: 10 },
  help: { color: colors.mist, lineHeight: 22, marginBottom: 16 },
  label: { color: colors.muted, marginBottom: 6, fontSize: 12 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.sand,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },
  btn: { backgroundColor: colors.brass, paddingVertical: 14, alignItems: 'center' },
  btnTxt: { color: colors.ink, fontWeight: '700' },
  ghost: { marginTop: 12, alignItems: 'center', padding: 10 },
  ghostTxt: { color: colors.brass },
});
