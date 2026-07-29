import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, formatINR } from '../api';
import { useCart } from '../cart';
import { colors } from '../theme';
import PipeVisual from '../components/PipeVisual';

export default function CartScreen({ navigation }) {
  const { items, setQty, remove } = useCart();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!items.length) {
      setQuote(null);
      return;
    }
    setLoading(true);
    api
      .quote(items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })))
      .then(setQuote)
      .catch(() => setQuote(null))
      .finally(() => setLoading(false));
  }, [items]);

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0f1311', '#1a221c']} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Cart</Text>
        {!items.length ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTxt}>No pipes yet.</Text>
            <Pressable style={styles.btn} onPress={() => navigation.navigate('Home')}>
              <Text style={styles.btnTxt}>Browse catalogue</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {items.map((item) => (
              <View key={item.product_id} style={styles.line}>
                <PipeVisual color={item.accent_color || colors.copper} height={72} />
                <View style={{ flex: 1, marginTop: 10 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>
                    {item.material} · {formatINR(item.price)}
                  </Text>
                  <View style={styles.qtyRow}>
                    <Pressable
                      style={styles.qtyBtn}
                      onPress={() => setQty(item.product_id, item.quantity - 1)}
                    >
                      <Text style={styles.qtyTxt}>−</Text>
                    </Pressable>
                    <Text style={styles.qtyVal}>{item.quantity}</Text>
                    <Pressable
                      style={styles.qtyBtn}
                      onPress={() => setQty(item.product_id, item.quantity + 1)}
                    >
                      <Text style={styles.qtyTxt}>+</Text>
                    </Pressable>
                    <Pressable onPress={() => remove(item.product_id)}>
                      <Text style={styles.remove}>Remove</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Cost breakdown</Text>
              {loading ? <ActivityIndicator color={colors.brass} /> : null}
              {quote ? (
                <>
                  <Row label="Pipe cost" value={formatINR(quote.breakdown.pipe_cost)} />
                  <Row label="Shipping / freight" value={formatINR(quote.breakdown.shipping)} />
                  <Row
                    label={`GST (${quote.breakdown.gst_percent}%)`}
                    value={formatINR(quote.breakdown.gst)}
                  />
                  <View style={styles.grand}>
                    <Text style={styles.grandLabel}>Grand total</Text>
                    <Text style={styles.grandVal}>{formatINR(quote.breakdown.grand_total)}</Text>
                  </View>
                </>
              ) : null}
            </View>

            <Pressable style={styles.btn} onPress={() => navigation.navigate('Checkout')}>
              <Text style={styles.btnTxt}>Proceed to order</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowVal}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { color: colors.sand, fontSize: 30, fontWeight: '500', marginBottom: 16, marginTop: 8 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyTxt: { color: colors.muted, marginBottom: 16 },
  line: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.forest,
    padding: 12,
    marginBottom: 12,
  },
  name: { color: colors.sand, fontWeight: '600', fontSize: 16 },
  meta: { color: colors.muted, marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  qtyBtn: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyTxt: { color: colors.sand, fontSize: 18 },
  qtyVal: { color: colors.sand, width: 28, textAlign: 'center' },
  remove: { color: colors.danger, marginLeft: 8 },
  panel: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.forest,
    padding: 16,
    marginVertical: 8,
  },
  panelTitle: { color: colors.sand, fontSize: 18, marginBottom: 12, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  rowLabel: { color: colors.mist },
  rowVal: { color: colors.sand },
  grand: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  grandLabel: { color: colors.sand, fontSize: 17 },
  grandVal: { color: colors.brass, fontSize: 20, fontWeight: '700' },
  btn: {
    backgroundColor: colors.brass,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  btnTxt: { color: colors.ink, fontWeight: '700', fontSize: 16 },
});
