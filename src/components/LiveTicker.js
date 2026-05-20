import React, { useRef, useEffect } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../theme';

const ITEM_W = 148;

export default function LiveTicker({ stocks }) {
  const items = Object.values(stocks);
  const half = items.length * ITEM_W;
  const doubled = [...items, ...items];
  const tx = useRef(new Animated.Value(0)).current;
  const animRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const run = () => {
      tx.setValue(0);
      animRef.current = Animated.timing(tx, {
        toValue: -half,
        duration: half * 48,
        easing: Easing.linear,
        useNativeDriver: true,
      });
      animRef.current.start(({ finished }) => {
        if (finished) run();
      });
    };
    run();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.25, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();

    return () => animRef.current?.stop();
  }, []);

  return (
    <View style={styles.wrapper}>
      <View style={styles.badge}>
        <Animated.View style={[styles.dot, { opacity: pulseAnim }]} />
        <Text style={styles.liveText}>LIVE</Text>
      </View>
      <View style={styles.overflow}>
        <Animated.View style={[styles.row, { transform: [{ translateX: tx }] }]}>
          {doubled.map((s, i) => {
            const pos = s.changePercent >= 0;
            return (
              <View key={`${s.symbol}-${i}`} style={[styles.item, { width: ITEM_W }]}>
                <Text style={styles.sym}>{s.symbol}</Text>
                <Text style={styles.price}>${s.price.toFixed(2)}</Text>
                <Text style={[styles.pct, { color: pos ? colors.gain.text : colors.loss.text }]}>
                  {pos ? '▲' : '▼'}{Math.abs(s.changePercent).toFixed(2)}%
                </Text>
              </View>
            );
          })}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    height: 36,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    height: '100%',
    backgroundColor: colors.brand.blueSubtle,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
  liveText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1.2,
  },
  overflow: {
    flex: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.borderSubtle,
  },
  sym: {
    fontSize: typography.xs,
    fontWeight: '700',
    color: colors.text.primary,
  },
  price: {
    fontSize: typography.xs,
    color: colors.text.secondary,
  },
  pct: {
    fontSize: 10,
    fontWeight: '700',
  },
});
