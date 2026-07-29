import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, formatINR, productImage } from '../api';
import { useCart } from '../cart';
import { colors } from '../theme';
import PipeImage from '../components/PipeImage';

export default function ProductScreen({ route, navigation }) {
  const { idOrSlug } = route.params;
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const { add } = useCart();

  useEffect(() => {
    api
      .getProduct(idOrSlug)
      .then(setProduct)
      .catch((e) => setError(e.message));
  }, [idOrSlug]);

  if (error) {
    return (
      <View style={styles.root}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
          <Text style={styles.btnTxt}>Back</Text>
        </Pressable>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.root, { justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.brass} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0f1311', '#1a221c']} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={styles.content}>
        <PipeImage
          uri={productImage(product)}
          accent={product.accent_color}
          name={product.name}
          height={260}
        />
        <Text style={styles.cat}>{product.category_name}</Text>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.meta}>{product.description}</Text>
        <Text style={styles.meta}>
          {product.material} · Ø{Number(product.diameter_mm)}mm · {Number(product.length_m)}m ·{' '}
          {product.pressure_rating || '—'} · Stock {product.stock}
        </Text>
        <Text style={styles.price}>{formatINR(product.price)}</Text>
        <View style={styles.qtyRow}>
          <Pressable style={styles.qtyBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}>
            <Text style={styles.qtyTxt}>−</Text>
          </Pressable>
          <Text style={styles.qtyVal}>{qty}</Text>
          <Pressable
            style={styles.qtyBtn}
            onPress={() => setQty((q) => Math.min(product.stock, q + 1))}
          >
            <Text style={styles.qtyTxt}>+</Text>
          </Pressable>
        </View>
        <Pressable
          style={styles.btn}
          onPress={() => {
            add(product, qty);
            navigation.navigate('Cart');
          }}
        >
          <Text style={styles.btnTxt}>Add to cart</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  content: { paddingBottom: 40 },
  cat: { color: colors.muted, marginTop: 14, marginHorizontal: 20 },
  name: { color: colors.sand, fontSize: 26, fontWeight: '600', marginHorizontal: 20, marginTop: 4 },
  meta: { color: colors.mist, marginHorizontal: 20, marginTop: 10, lineHeight: 22 },
  price: { color: colors.brass, fontSize: 28, fontWeight: '700', margin: 20 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, gap: 10 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyTxt: { color: colors.sand, fontSize: 18 },
  qtyVal: { color: colors.sand, width: 28, textAlign: 'center' },
  btn: {
    margin: 20,
    backgroundColor: colors.brass,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnTxt: { color: colors.ink, fontWeight: '700', fontSize: 16 },
  error: { color: colors.danger, margin: 20 },
});
