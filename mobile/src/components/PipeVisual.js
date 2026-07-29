import { View, StyleSheet } from 'react-native';

export default function PipeVisual({ color = '#b87333', height = 120 }) {
  return (
    <View style={[styles.box, { height }]}>
      <View style={[styles.pipe, { backgroundColor: color, shadowColor: color }]} />
      <View style={[styles.hole, { borderColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pipe: {
    height: 28,
    marginHorizontal: 8,
    borderRadius: 14,
    transform: [{ rotate: '-14deg' }],
    opacity: 0.95,
  },
  hole: {
    position: 'absolute',
    right: '18%',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 6,
    backgroundColor: '#2a2a2a',
  },
});
