import { useState } from 'react';
import {
  View,
  Image,
  Modal,
  StyleSheet,
  Pressable,
  Text,
  Dimensions,
  ScrollView,
} from 'react-native';
import { colors } from '../theme';
import PipeVisual from './PipeVisual';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export default function PipeImage({ uri, accent, height = 180, name = 'Pipe' }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [scale, setScale] = useState(1);

  if (!uri || failed) {
    return <PipeVisual color={accent || colors.copper} height={height} />;
  }

  return (
    <>
      <Pressable onPress={() => setOpen(true)}>
        <Image
          source={{ uri }}
          style={{ width: '100%', height, backgroundColor: '#0c100e' }}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
        <View style={styles.hint}>
          <Text style={styles.hintTxt}>Tap to zoom</Text>
        </View>
      </Pressable>

      <Modal visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.modal}>
          <View style={styles.bar}>
            <Text style={styles.title} numberOfLines={1}>
              {name}
            </Text>
            <View style={styles.actions}>
              <Pressable style={styles.chip} onPress={() => setScale((s) => Math.min(4, s + 0.4))}>
                <Text style={styles.chipTxt}>+</Text>
              </Pressable>
              <Pressable style={styles.chip} onPress={() => setScale((s) => Math.max(1, s - 0.4))}>
                <Text style={styles.chipTxt}>−</Text>
              </Pressable>
              <Pressable
                style={styles.chip}
                onPress={() => {
                  setScale(1);
                }}
              >
                <Text style={styles.chipTxt}>Reset</Text>
              </Pressable>
              <Pressable
                style={[styles.chip, styles.close]}
                onPress={() => {
                  setScale(1);
                  setOpen(false);
                }}
              >
                <Text style={[styles.chipTxt, { color: colors.ink }]}>Close</Text>
              </Pressable>
            </View>
          </View>
          <ScrollView
            maximumZoomScale={4}
            minimumZoomScale={1}
            centerContent
            contentContainerStyle={styles.scroll}
          >
            <Image
              source={{ uri }}
              style={{
                width: SCREEN_W,
                height: SCREEN_H * 0.7,
                transform: [{ scale }],
              }}
              resizeMode="contain"
            />
          </ScrollView>
          <Text style={styles.help}>Pinch or use + / − to inspect the pipe closely</Text>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    backgroundColor: 'rgba(18,23,20,0.8)',
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  hintTxt: { color: colors.brass, fontSize: 12 },
  modal: { flex: 1, backgroundColor: '#090c0a', paddingTop: 48 },
  bar: { paddingHorizontal: 16, marginBottom: 8 },
  title: { color: colors.sand, fontSize: 18, fontWeight: '600', marginBottom: 10 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.brass,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  close: { backgroundColor: colors.brass },
  chipTxt: { color: colors.brass, fontWeight: '700' },
  scroll: { alignItems: 'center', justifyContent: 'center' },
  help: { color: colors.muted, textAlign: 'center', padding: 16 },
});
