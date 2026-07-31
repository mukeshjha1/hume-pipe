import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, formatINR, productImage, getApiBase, initApiBase } from '../api';
import { useCart } from '../cart';
import { colors } from '../theme';
import PipeImage from '../components/PipeImage';

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [apiBase, setApiBaseLabel] = useState('');
  const { add, count } = useCart();

  async function load() {
    setLoading(true);
    setError('');
    await initApiBase();
    setApiBaseLabel(getApiBase());
    try {
      const params = {};
      if (cat) params.category = cat;
      if (q.trim()) params.q = q.trim();
      const [cats, list] = await Promise.all([
        api.getCategories().catch(() => []),
        api.getProducts(params),
      ]);
      setCategories(cats);
      setProducts(list);
    } catch (e) {
      setError(e.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [cat, q]);

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0f1311', '#1a221c', '#121714']} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <Text style={styles.brand}>
            HUME<Text style={styles.brandPipe}>PIPE</Text>
          </Text>
          <View style={styles.topActions}>
            <Pressable style={styles.cartBtn} onPress={() => navigation.navigate('Settings')}>
              <Text style={styles.cartTxt}>API</Text>
            </Pressable>
            <Pressable style={styles.cartBtn} onPress={() => navigation.navigate('Cart')}>
              <Text style={styles.cartTxt}>Cart · {count}</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.hero}>Pipes chosen{'\n'}with certainty.</Text>
        <Text style={styles.sub}>
          See diameter, material and price. Order in minutes — WhatsApp & email alerts for your
          team.
        </Text>

        <TextInput
          placeholder="Search pipes…"
          placeholderTextColor={colors.muted}
          value={q}
          onChangeText={setQ}
          style={styles.search}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          <Pressable onPress={() => setCat('')} style={[styles.chip, !cat && styles.chipActive]}>
            <Text style={[styles.chipTxt, !cat && styles.chipTxtActive]}>All</Text>
          </Pressable>
          {categories.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCat(c.slug)}
              style={[styles.chip, cat === c.slug && styles.chipActive]}
            >
              <Text style={[styles.chipTxt, cat === c.slug && styles.chipTxtActive]}>{c.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {loading ? <ActivityIndicator color={colors.brass} style={{ marginTop: 24 }} /> : null}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{error}</Text>
            <Text style={styles.apiHint}>Current API: {apiBase || getApiBase()}</Text>
            <Pressable style={styles.retryBtn} onPress={() => navigation.navigate('Settings')}>
              <Text style={styles.retryTxt}>Open API Settings</Text>
            </Pressable>
            <Pressable style={[styles.retryBtn, { marginTop: 8 }]} onPress={load}>
              <Text style={styles.retryTxt}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.grid}>
          {products.map((p) => (
            <View key={p.id} style={styles.card}>
              <Pressable onPress={() => navigation.navigate('Product', { idOrSlug: p.slug })}>
                <PipeImage
                  uri={productImage(p)}
                  accent={p.accent_color}
                  name={p.name}
                  height={160}
                />
              </Pressable>
              <Text style={styles.cat}>{p.category_name}</Text>
              <Pressable onPress={() => navigation.navigate('Product', { idOrSlug: p.slug })}>
                <Text style={styles.name}>{p.name}</Text>
              </Pressable>
              <Text style={styles.meta}>
                {p.material} · Ø{Number(p.diameter_mm)}mm · {Number(p.length_m)}m · Stock {p.stock}
              </Text>
              <View style={styles.row}>
                <Text style={styles.price}>{formatINR(p.price)}</Text>
                <Pressable
                  style={styles.addBtn}
                  onPress={() => {
                    add(p);
                    navigation.navigate('Cart');
                  }}
                >
                  <Text style={styles.addTxt}>Add</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { padding: 20, paddingBottom: 48 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 28,
  },
  topActions: { flexDirection: 'row', gap: 8 },
  brand: {
    color: colors.brass,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 1,
  },
  brandPipe: { color: colors.sand, fontWeight: '400', letterSpacing: 3, fontSize: 16 },
  cartBtn: {
    borderWidth: 1,
    borderColor: colors.brass,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cartTxt: { color: colors.brass, fontWeight: '600' },
  hero: {
    color: colors.sand,
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '500',
    marginBottom: 12,
  },
  sub: { color: colors.mist, fontSize: 15, lineHeight: 22, marginBottom: 20, maxWidth: 340 },
  search: {
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.sand,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    backgroundColor: 'rgba(18,23,20,0.7)',
  },
  chips: { marginBottom: 18 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  chipActive: { borderColor: colors.brass, backgroundColor: 'rgba(196,165,116,0.1)' },
  chipTxt: { color: colors.mist },
  chipTxtActive: { color: colors.brass },
  grid: { gap: 14 },
  card: {
    backgroundColor: colors.forest,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 12,
  },
  cat: { color: colors.muted, marginTop: 10, fontSize: 12 },
  name: { color: colors.sand, fontSize: 17, fontWeight: '600', marginTop: 2 },
  meta: { color: colors.muted, marginTop: 4, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: colors.brass, fontSize: 22, fontWeight: '600' },
  addBtn: { backgroundColor: colors.brass, paddingHorizontal: 16, paddingVertical: 10 },
  addTxt: { color: colors.ink, fontWeight: '700' },
  errorBox: {
    borderWidth: 1,
    borderColor: colors.danger,
    padding: 12,
    marginBottom: 16,
    backgroundColor: 'rgba(208,136,122,0.08)',
  },
  error: { color: colors.danger, marginBottom: 8 },
  apiHint: { color: colors.mist, fontSize: 12, marginBottom: 10 },
  retryBtn: {
    borderWidth: 1,
    borderColor: colors.brass,
    paddingVertical: 10,
    alignItems: 'center',
  },
  retryTxt: { color: colors.brass, fontWeight: '600' },
});
