import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography, borderRadius } from '../theme';

export default function MetricCard({ metric }) {
  const isPos = !metric.change.startsWith('-');

  return (
    <View style={styles.card}>
      <Text style={styles.name}>{metric.name}</Text>
      <Text style={styles.value}>{metric.value}</Text>
      <Text style={[styles.change, { color: isPos ? colors.gain.text : colors.loss.text }]}>
        {metric.change}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 112,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  name: {
    fontSize: typography.xs,
    color: colors.text.secondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  value: {
    fontSize: typography.md,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 2,
  },
  change: {
    fontSize: typography.xs,
    fontWeight: '600',
  },
});
