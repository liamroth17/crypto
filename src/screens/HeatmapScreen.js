import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '../theme';
import { sectorData, stocksBySymbol } from '../data/mockStocks';

const { width: W } = Dimensions.get('window');
const TILE_GAP = spacing.xs;
const TILES_PER_ROW = 4;
const TILE_W = (W - spacing.md * 2 - spacing.md * 2 - TILE_GAP * (TILES_PER_ROW - 1)) / TILES_PER_ROW;

const PERIODS = ['1D', '1W', '1M', '3M', '1Y'];

const PERIOD_MULT = { '1D': 1, '1W': 4.2, '1M': 18, '3M': 42, '1Y': 130 };

const LEGEND = [
  { color: '#7F1D1D', label: '< -3%' },
  { color: '#B91C1C', label: '< -1%' },
  { color: '#374151', label: '~0%' },
  { color: '#15803D', label: '> +1%' },
  { color: '#14532D', label: '> +3%' },
];

function heatColor(pct) {
  if (pct <= -3) return '#7F1D1D';
  if (pct <= -2) return '#991B1B';
  if (pct <= -1) return '#B91C1C';
  if (pct <= -0.3) return '#DC2626';
  if (pct < 0.3) return '#374151';
  if (pct < 1) return '#15803D';
  if (pct < 2) return '#16A34A';
  if (pct < 3) return '#15803D';
  return '#14532D';
}

function seedRandom(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return ((h >>> 0) / 0xffffffff) * 0.4 + 0.8;
}

export default function HeatmapScreen() {
  const [period, setPeriod] = useState('1D');
  const [detail, setDetail] = useState(null);

  const mult = PERIOD_MULT[period];

  const adjustedSectors = useMemo(() =>
    sectorData.map(sector => ({
      ...sector,
      adjPct: sector.changePercent * mult,
      stocks: sector.stocks.map(sym => {
        const s = stocksBySymbol[sym];
        if (!s) return null;
        const adjPct = s.changePercent * mult * seedRandom(sym + period);
        return { ...s, adjPct };
      }).filter(Boolean),
    })),
    [period]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Market Heatmap</Text>
          <Text style={styles.subtitle}>S&P 500 Sectors · Tap tiles for details</Text>
        </View>
      </View>

      {/* Period Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.periodRow}
      >
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodTxt, period === p && styles.periodTxtActive]}>{p}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        {LEGEND.map(l => (
          <View key={l.label} style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: l.color }]} />
            <Text style={styles.legendLabel}>{l.label}</Text>
          </View>
        ))}
      </View>

      {/* Heatmap Grid */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {adjustedSectors.map(sector => (
          <View key={sector.name} style={styles.sectorBlock}>
            <View style={[
              styles.sectorHeader,
              { backgroundColor: heatColor(sector.adjPct) + '44' },
            ]}>
              <Text style={styles.sectorName}>{sector.name}</Text>
              <View style={[
                styles.sectorBadge,
                { backgroundColor: heatColor(sector.adjPct) },
              ]}>
                <Text style={styles.sectorBadgeTxt}>
                  {sector.adjPct >= 0 ? '+' : ''}{sector.adjPct.toFixed(2)}%
                </Text>
              </View>
            </View>

            <View style={styles.tilesRow}>
              {sector.stocks.map(s => (
                <TouchableOpacity
                  key={s.symbol}
                  style={[styles.tile, { backgroundColor: heatColor(s.adjPct) }]}
                  onPress={() => setDetail(s)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.tileSym} numberOfLines={1}>{s.symbol}</Text>
                  <Text style={styles.tilePct}>
                    {s.adjPct >= 0 ? '+' : ''}{s.adjPct.toFixed(1)}%
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
        <View style={{ height: spacing.xl }} />
      </ScrollView>

      {/* Detail Modal */}
      <Modal visible={!!detail} transparent animationType="fade" onRequestClose={() => setDetail(null)}>
        <Pressable style={styles.modalBg} onPress={() => setDetail(null)}>
          {detail && (
            <Pressable style={styles.detailCard} onPress={e => e.stopPropagation()}>
              <View style={styles.detailTop}>
                <View style={[styles.detailColorBar, { backgroundColor: heatColor(detail.adjPct) }]} />
                <View style={styles.detailTitles}>
                  <Text style={styles.detailSym}>{detail.symbol}</Text>
                  <Text style={styles.detailName}>{detail.name}</Text>
                </View>
                <TouchableOpacity onPress={() => setDetail(null)} style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>

              <DetailRow label="Price" value={`$${detail.price.toFixed(2)}`} />
              <DetailRow
                label={`${period} Change`}
                value={`${detail.adjPct >= 0 ? '+' : ''}${detail.adjPct.toFixed(2)}%`}
                valueColor={detail.adjPct >= 0 ? colors.gain.text : colors.loss.text}
              />
              <DetailRow
                label="1D Change"
                value={`${detail.changePercent >= 0 ? '+' : ''}${detail.changePercent.toFixed(2)}%`}
                valueColor={detail.changePercent >= 0 ? colors.gain.text : colors.loss.text}
              />
              <DetailRow label="Sector" value={detail.sector} />
              <DetailRow
                label="Market Cap"
                value={`$${(detail.marketCap / 1e9).toFixed(0)}B`}
              />
              <DetailRow label="Volume" value={detail.volume} last />
            </Pressable>
          )}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function DetailRow({ label, value, valueColor, last }) {
  return (
    <View style={[detStyles.row, !last && detStyles.rowBorder]}>
      <Text style={detStyles.label}>{label}</Text>
      <Text style={[detStyles.value, valueColor && { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const detStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  label: { fontSize: typography.sm, color: colors.text.secondary },
  value: { fontSize: typography.sm, fontWeight: '700', color: colors.text.primary },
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
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: typography.xxl,
    fontWeight: '800',
    color: colors.text.primary,
  },
  subtitle: {
    fontSize: typography.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  periodRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  periodBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodBtnActive: {
    backgroundColor: colors.brand.blueSubtle,
    borderColor: colors.brand.blueSubtle,
  },
  periodTxt: {
    fontSize: typography.sm,
    fontWeight: '700',
    color: colors.text.secondary,
  },
  periodTxtActive: {
    color: '#FFFFFF',
  },
  legend: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendSwatch: {
    width: 11,
    height: 11,
    borderRadius: 2,
  },
  legendLabel: {
    fontSize: 10,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  sectorBlock: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  sectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectorName: {
    fontSize: typography.sm,
    fontWeight: '700',
    color: colors.text.primary,
  },
  sectorBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  sectorBadgeTxt: {
    fontSize: typography.xs,
    fontWeight: '700',
    color: '#fff',
  },
  tilesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.sm,
    gap: TILE_GAP,
  },
  tile: {
    width: TILE_W,
    height: 58,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  tileSym: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  tilePct: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: 2,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  detailCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  detailColorBar: {
    width: 4,
    height: 42,
    borderRadius: 2,
    marginRight: spacing.md,
  },
  detailTitles: {
    flex: 1,
  },
  detailSym: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.text.primary,
  },
  detailName: {
    fontSize: typography.sm,
    color: colors.text.secondary,
    marginTop: 1,
  },
  closeBtn: {
    padding: spacing.xs,
  },
});
