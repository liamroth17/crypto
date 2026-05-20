import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { colors, spacing, typography, borderRadius } from '../theme';

export default function IndexCard({ index }) {
  const isPos = index.changePercent >= 0;
  const changeColor = isPos ? colors.gain.text : colors.loss.text;
  const changeBg = isPos ? colors.gain.bg : colors.loss.bg;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const prevPriceRef = useRef(index.price);
  const [flashColor, setFlashColor] = useState('transparent');

  useEffect(() => {
    if (index.price !== prevPriceRef.current) {
      const up = index.price > prevPriceRef.current;
      prevPriceRef.current = index.price;
      setFlashColor(up ? 'rgba(46,160,67,0.22)' : 'rgba(198,40,40,0.22)');
      flashAnim.setValue(1);
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }).start();
    }
  }, [index.price]);

  return (
    <View style={styles.card}>
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: flashColor, opacity: flashAnim, borderRadius: borderRadius.lg }]}
      />
      <Text style={styles.name}>{index.name}</Text>
      <Text style={styles.price}>
        {index.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </Text>
      <View style={[styles.badge, { backgroundColor: changeBg }]}>
        <Text style={[styles.badgeText, { color: changeColor }]}>
          {isPos ? '+' : ''}{index.changePercent.toFixed(2)}%
        </Text>
      </View>
      <Text style={[styles.change, { color: changeColor }]}>
        {isPos ? '+' : ''}{index.change.toFixed(2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 148,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    overflow: 'hidden',
  },
  name: {
    fontSize: typography.xs,
    color: colors.text.secondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.xs,
  },
  price: {
    fontSize: typography.lg,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
  },
  badgeText: {
    fontSize: typography.xs,
    fontWeight: '700',
  },
  change: {
    fontSize: typography.xs,
    fontWeight: '500',
  },
});
