import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, formatINR } from '../api';
import { useCart } from '../cart';
import { colors } from '../theme';

const empty = {
  customer_name: '',
  customer_phone: '',
  customer_email: '',
  customer_address: '',
  customer_city: '',
  customer_state: '',
  customer_pincode: '',
  notes: '',
};

export default function CheckoutScreen({ navigation }) {
  const { items, clear } = useCart();
  const [form, setForm] = useState(empty);
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (!items.length && !done) navigation.navigate('Home');
  }, [items, done, navigation]);

  useEffect(() => {
    if (!items.length) return;
    api
      .quote(items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })))
      .then(setQuote)
      .catch(() => {});
  }, [items]);

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit() {
    setLoading(true);
    setError('');
    try {
      const result = await api.createOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      clear();
      setDone(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <View style={styles.root}>
        <LinearGradient colors={['#0f1311', '#1a221c']} style={StyleSheet.absoluteFill} />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Order placed</Text>
          <View style={styles.success}>
            <Text style={styles.successTxt}>{done.order.order_number}</Text>
            <Text style={styles.meta}>
              WhatsApp: {done.notifications.whatsapp.mode} · Email: {done.notifications.email.mode}
            </Text>
          </View>
          <Text style={styles.name}>Thanks, {done.order.customer_name}</Text>
          <Row label="Pipe cost" value={formatINR(done.breakdown.pipe_cost)} />
          <Row label="Shipping" value={formatINR(done.breakdown.shipping)} />
          <Row label="GST" value={formatINR(done.breakdown.gst)} />
          <Row label="Total" value={formatINR(done.breakdown.grand_total)} bold />
          <Pressable style={styles.btn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.btnTxt}>Back to catalogue</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient colors={['#0f1311', '#1a221c']} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Place order</Text>
        <Field label="Full name" value={form.customer_name} onChange={(v) => setField('customer_name', v)} />
        <Field label="Phone (WhatsApp)" value={form.customer_phone} onChange={(v) => setField('customer_phone', v)} keyboard="phone-pad" />
        <Field label="Email (optional)" value={form.customer_email} onChange={(v) => setField('customer_email', v)} keyboard="email-address" />
        <Field label="Address" value={form.customer_address} onChange={(v) => setField('customer_address', v)} multiline />
        <Field label="City" value={form.customer_city} onChange={(v) => setField('customer_city', v)} />
        <Field label="State" value={form.customer_state} onChange={(v) => setField('customer_state', v)} />
        <Field label="Pincode" value={form.customer_pincode} onChange={(v) => setField('customer_pincode', v)} keyboard="number-pad" />
        <Field label="Notes" value={form.notes} onChange={(v) => setField('notes', v)} multiline />

        {quote ? (
          <View style={styles.panel}>
            <Row label="Pipes" value={formatINR(quote.breakdown.pipe_cost)} />
            <Row label="Freight" value={formatINR(quote.breakdown.shipping)} />
            <Row label="GST" value={formatINR(quote.breakdown.gst)} />
            <Row label="Total" value={formatINR(quote.breakdown.grand_total)} bold />
          </View>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable style={[styles.btn, loading && { opacity: 0.6 }]} disabled={loading} onPress={submit}>
          <Text style={styles.btnTxt}>{loading ? 'Placing…' : 'Confirm order'}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, multiline, keyboard }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        keyboardType={keyboard || 'default'}
        placeholderTextColor={colors.muted}
        style={[styles.input, multiline && { minHeight: 80, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, bold && { color: colors.sand, fontSize: 16 }]}>{label}</Text>
      <Text style={[styles.rowVal, bold && { color: colors.brass, fontSize: 18, fontWeight: '700' }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, paddingBottom: 48 },
  title: { color: colors.sand, fontSize: 30, marginBottom: 16, marginTop: 8, fontWeight: '500' },
  field: { marginBottom: 12 },
  label: { color: colors.mist, marginBottom: 6, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.sand,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: 'rgba(18,23,20,0.8)',
  },
  panel: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.forest,
    padding: 14,
    marginVertical: 10,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  rowLabel: { color: colors.mist },
  rowVal: { color: colors.sand },
  btn: { backgroundColor: colors.brass, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  btnTxt: { color: colors.ink, fontWeight: '700', fontSize: 16 },
  error: { color: colors.danger, marginBottom: 8 },
  success: {
    borderLeftWidth: 3,
    borderLeftColor: colors.brass,
    backgroundColor: 'rgba(61,107,82,0.2)',
    padding: 12,
    marginBottom: 16,
  },
  successTxt: { color: colors.brass, fontWeight: '700', fontSize: 16 },
  meta: { color: colors.mist, marginTop: 4 },
  name: { color: colors.sand, fontSize: 20, marginBottom: 16 },
});
