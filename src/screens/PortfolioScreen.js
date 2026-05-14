import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius, ALLOCATION_COLORS } from '../theme';
import { PortfolioContext } from '../context/PortfolioContext';
import { stocksBySymbol } from '../data/mockStocks';
import AddHoldingModal from '../components/AddHoldingModal';

const { width: W } = Dimensions.get('window');

function fmtCurrency(v) {
  const abs = Math.abs(v);
  if (abs >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (abs >= 1000) return `$${(v / 1000).toFixed(1)}K`;
  return `$${v.toFixed(2)}`;
}

function fmtPct(v) {
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
}

export default function PortfolioScreen() {
  const { holdings, removeHolding } = useContext(PortfolioContext);
  const [showModal, setShowModal] = useState(false);

  const totals = holdings.reduce(
    (acc, h) => {
      const s = stocksBySymbol[h.symbol];
      const cur = s ? s.price : h.avgPrice;
      const curVal = cur * h.shares;
      const cost = h.avgPrice * h.shares;
      const dayChg = s ? s.change * h.shares : 0;
      return {
        value: acc.value + curVal,
        cost: acc.cost + cost,
        dayPnL: acc.dayPnL + dayChg,
      };
    },
    { value: 0, cost: 0, dayPnL: 0 }
  );

  const totalPnL = totals.value - totals.cost;
  const totalPnLPct = totals.cost > 0 ? (totalPnL / totals.cost) * 100 : 0;
  const dayPct = totals.cost > 0 ? (totals.dayPnL / totals.cost) * 100 : 0;

  const confirmRemove = (symbol) =>
    Alert.alert('Remove Holding', `Remove ${symbol} from your portfolio?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeHolding(symbol) },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Portfolio</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {holdings.length === 0 ? (
          <EmptyState onAdd={() => setShowModal(true)} />
        ) : (
          <>
            {/* Summary Card */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>Total Portfolio Value</Text>
              <Text style={styles.totalValue}>{fmtCurrency(totals.value)}</Text>

              <View style={styles.metricsRow}>
                <MetricBox
                  label="Day P&L"
                  value={`${totals.dayPnL >= 0 ? '+' : ''}${fmtCurrency(totals.dayPnL)}`}
                  sub={fmtPct(dayPct)}
                  positive={totals.dayPnL >= 0}
                />
                <View style={styles.metricDiv} />
                <MetricBox
                  label="Total P&L"
                  value={`${totalPnL >= 0 ? '+' : ''}${fmtCurrency(totalPnL)}`}
                  sub={fmtPct(totalPnLPct)}
                  positive={totalPnL >= 0}
                />
                <View style={styles.metricDiv} />
                <MetricBox
                  label="Cost Basis"
                  value={fmtCurrency(totals.cost)}
                  sub={`${holdings.length} holdings`}
                  positive={null}
                />
              </View>
            </View>

            {/* Allocation */}
            <Text style={styles.sectionTitle}>Allocation</Text>
            <View style={styles.card}>
              <View style={styles.allocBar}>
                {holdings.map((h, i) => {
                  const s = stocksBySymbol[h.symbol];
                  const val = (s ? s.price : h.avgPrice) * h.shares;
                  const frac = totals.value > 0 ? val / totals.value : 0;
                  return (
                    <View
                      key={h.symbol}
                      style={[
                        styles.allocSegment,
                        { flex: frac, backgroundColor: ALLOCATION_COLORS[i % ALLOCATION_COLORS.length] },
                      ]}
                    />
                  );
                })}
              </View>
              <View style={styles.allocLegend}>
                {holdings.map((h, i) => {
                  const s = stocksBySymbol[h.symbol];
                  const val = (s ? s.price : h.avgPrice) * h.shares;
                  const pct = totals.value > 0 ? (val / totals.value) * 100 : 0;
                  return (
                    <View key={h.symbol} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: ALLOCATION_COLORS[i % ALLOCATION_COLORS.length] }]} />
                      <Text style={styles.legendSym}>{h.symbol}</Text>
                      <Text style={styles.legendPct}>{pct.toFixed(1)}%</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Holdings */}
            <Text style={styles.sectionTitle}>Holdings</Text>
            <View style={styles.card}>
              {holdings.map((h, i) => {
                const s = stocksBySymbol[h.symbol];
                const cur = s ? s.price : h.avgPrice;
                const curVal = cur * h.shares;
                const cost = h.avgPrice * h.shares;
                const pnl = curVal - cost;
                const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
                const dayChg = s ? s.change * h.shares : 0;

                return (
                  <View key={h.symbol}>
                    {i > 0 && <View style={styles.rowDiv} />}
                    <TouchableOpacity
                      style={styles.holdingRow}
                      onLongPress={() => confirmRemove(h.symbol)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.holdingAvatar}>
                        <Text style={styles.avatarText}>
                          {h.symbol.replace('.', '').substring(0, 2)}
                        </Text>
                      </View>
                      <View style={styles.holdingMid}>
                        <Text style={styles.holdingSym}>{h.symbol}</Text>
                        <Text style={styles.holdingName} numberOfLines={1}>
                          {h.name}
                        </Text>
                        <Text style={styles.holdingDetail}>
                          {h.shares} sh @ ${h.avgPrice.toFixed(2)}
                        </Text>
                      </View>
                      <View style={styles.holdingRight}>
                        <Text style={styles.holdingVal}>{fmtCurrency(curVal)}</Text>
                        <Text style={[styles.holdingPnL, { color: pnl >= 0 ? colors.gain.text : colors.loss.text }]}>
                          {pnl >= 0 ? '+' : ''}{fmtCurrency(pnl)} ({fmtPct(pnlPct)})
                        </Text>
                        <Text style={[styles.holdingDay, { color: dayChg >= 0 ? colors.gain.text : colors.loss.text }]}>
                          Day {dayChg >= 0 ? '+' : ''}{fmtCurrency(dayChg)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
            <Text style={styles.hint}>Long press a holding to remove it</Text>
          </>
        )}
        <View style={{ height: spacing.xl }} />
      </ScrollView>

      <AddHoldingModal visible={showModal} onClose={() => setShowModal(false)} />
    </SafeAreaView>
  );
}

function MetricBox({ label, value, sub, positive }) {
  const valColor =
    positive === null ? colors.text.primary : positive ? colors.gain.text : colors.loss.text;
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={metStyles.label}>{label}</Text>
      <Text style={[metStyles.value, { color: valColor }]}>{value}</Text>
      <Text style={[metStyles.sub, { color: positive === null ? colors.text.muted : valColor }]}>
        {sub}
      </Text>
    </View>
  );
}

function EmptyState({ onAdd }) {
  return (
    <View style={emptyStyles.wrap}>
      <Ionicons name="briefcase-outline" size={72} color={colors.text.muted} />
      <Text style={emptyStyles.title}>No Holdings Yet</Text>
      <Text style={emptyStyles.sub}>
        Add stocks to start tracking your portfolio performance
      </Text>
      <TouchableOpacity style={emptyStyles.btn} onPress={onAdd}>
        <Ionicons name="add-circle-outline" size={20} color="#fff" />
        <Text style={emptyStyles.btnText}>Add First Holding</Text>
      </TouchableOpacity>
    </View>
  );
}

const metStyles = StyleSheet.create({
  label: { fontSize: typography.xs, color: colors.text.secondary, marginBottom: 4, fontWeight: '600' },
  value: { fontSize: typography.md, fontWeight: '700' },
  sub: { fontSize: typography.xs, marginTop: 2 },
});

const emptyStyles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: spacing.xxl,
  },
  title: {
    fontSize: typography.xl,
    fontWeight: '700',
    color: colors.text.primary,
    marginTop: spacing.lg,
  },
  sub: {
    fontSize: typography.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brand.blueSubtle,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  btnText: { fontSize: typography.md, fontWeight: '700', color: '#fff' },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    fontSize: typography.xxl,
    fontWeight: '800',
    color: colors.text.primary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brand.blueSubtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  addBtnText: {
    fontSize: typography.sm,
    fontWeight: '700',
    color: '#fff',
  },
  summaryCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  summaryLabel: {
    fontSize: typography.xs,
    color: colors.text.secondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  totalValue: {
    fontSize: typography.xxxl,
    fontWeight: '800',
    color: colors.text.primary,
    marginVertical: spacing.sm,
  },
  metricsRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderSubtle,
  },
  metricDiv: {
    width: 1,
    backgroundColor: colors.borderSubtle,
    marginHorizontal: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.md,
    fontWeight: '700',
    color: colors.text.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  card: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  allocBar: {
    flexDirection: 'row',
    height: 10,
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    margin: spacing.md,
  },
  allocSegment: {
    height: '100%',
  },
  allocLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendSym: {
    fontSize: typography.xs,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  legendPct: {
    fontSize: typography.xs,
    color: colors.text.muted,
    marginLeft: 2,
  },
  rowDiv: {
    height: 1,
    backgroundColor: colors.borderSubtle,
    marginLeft: 60 + spacing.lg,
  },
  holdingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  holdingAvatar: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: typography.sm,
    fontWeight: '800',
    color: colors.brand.blue,
  },
  holdingMid: {
    flex: 1,
    marginRight: spacing.md,
  },
  holdingSym: {
    fontSize: typography.md,
    fontWeight: '700',
    color: colors.text.primary,
  },
  holdingName: {
    fontSize: typography.xs,
    color: colors.text.secondary,
    marginTop: 1,
  },
  holdingDetail: {
    fontSize: typography.xs,
    color: colors.text.muted,
    marginTop: 2,
  },
  holdingRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  holdingVal: {
    fontSize: typography.md,
    fontWeight: '700',
    color: colors.text.primary,
  },
  holdingPnL: {
    fontSize: typography.xs,
    fontWeight: '600',
  },
  holdingDay: {
    fontSize: typography.xs,
    fontWeight: '500',
  },
  hint: {
    textAlign: 'center',
    fontSize: typography.xs,
    color: colors.text.muted,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
