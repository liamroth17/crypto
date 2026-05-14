import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography, borderRadius } from '../theme';

export default function StockRow({ stock, showDivider }) {
  const isPos = stock.changePercent >= 0;

  return (
    <View style={[styles.row, showDivider && styles.divider]}>
      <View style={styles.left}>
        <Text style={styles.symbol}>{stock.symbol}</Text>
        <Text style={styles.name} numberOfLines={1}>{stock.name}</Text>
        <Text style={styles.volume}>Vol: {stock.volume}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.price}>${stock.price.toFixed(2)}</Text>
        <View style={[styles.badge, { backgroundColor: isPos ? colors.gain.bg : colors.loss.bg }]}>
          <Text style={[styles.badgeText, { color: isPos ? colors.gain.text : colors.loss.text }]}>
            {isPos ? '+' : ''}{stock.changePercent.toFixed(2)}%
          </Text>
        </View>
        <Text style={[styles.changeAmt, { color: isPos ? colors.gain.text : colors.loss.text }]}>
          {isPos ? '+' : ''}${Math.abs(stock.change).toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  left: {
    flex: 1,
    marginRight: spacing.md,
  },
  symbol: {
    fontSize: typography.md,
    fontWeight: '700',
    color: colors.text.primary,
  },
  name: {
    fontSize: typography.sm,
    color: colors.text.secondary,
    marginTop: 1,
  },
  volume: {
    fontSize: typography.xs,
    color: colors.text.muted,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 3,
  },
  price: {
    fontSize: typography.md,
    fontWeight: '700',
    color: colors.text.primary,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    fontSize: typography.xs,
    fontWeight: '700',
  },
  changeAmt: {
    fontSize: typography.xs,
    fontWeight: '500',
  },
});
