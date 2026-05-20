import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius } from '../theme';
import { keyMetrics, sectorData } from '../data/mockStocks';
import { useRealtime } from '../context/RealtimeContext';
import IndexCard from '../components/IndexCard';
import MetricCard from '../components/MetricCard';
import StockRow from '../components/StockRow';
import LiveTicker from '../components/LiveTicker';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function isMarketOpen() {
  const now = new Date();
  const day = now.getDay();
  if (day === 0 || day === 6) return false;
  const etHour = now.getUTCHours() - 4;
  return etHour >= 9.5 && etHour < 16;
}

function getMovers(stocks, n = 5) {
  const list = Object.values(stocks).sort((a, b) => b.changePercent - a.changePercent);
  return { gainers: list.slice(0, n), losers: list.slice(-n).reverse() };
}

function fmtTime(d) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function DashboardScreen() {
  const { stocks, indices, lastUpdated } = useRealtime();
  const [refreshing, setRefreshing] = useState(false);
  const marketOpen = isMarketOpen();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.2, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  }, []);

  const { gainers, losers } = getMovers(stocks);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <View style={styles.updatedRow}>
            <Animated.View style={[styles.liveDot, { opacity: pulseAnim }]} />
            <Text style={styles.updatedText}>Updated {fmtTime(lastUpdated)}</Text>
          </View>
        </View>
        <View style={[styles.statusPill, { backgroundColor: marketOpen ? colors.gain.bg : colors.neutral.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: marketOpen ? colors.gain.text : colors.text.muted }]} />
          <Text style={[styles.statusText, { color: marketOpen ? colors.gain.text : colors.text.muted }]}>
            {marketOpen ? 'Open' : 'Closed'}
          </Text>
        </View>
      </View>

      {/* Live ticker tape */}
      <LiveTicker stocks={stocks} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.brand.blue}
          />
        }
      >
        {/* Market Indices */}
        <SectionHeader title="Market Indices" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
          {indices.map(idx => <IndexCard key={idx.symbol} index={idx} />)}
        </ScrollView>

        {/* Key Metrics */}
        <SectionHeader title="Key Metrics" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
          {keyMetrics.map(m => <MetricCard key={m.name} metric={m} />)}
        </ScrollView>

        {/* Top Gainers */}
        <SectionHeader title="Top Gainers" badge={{ label: 'Today', color: colors.gain.text, bg: colors.gain.bg }} />
        <View style={styles.card}>
          {gainers.map((s, i) => (
            <StockRow key={s.symbol} stock={s} showDivider={i < gainers.length - 1} />
          ))}
        </View>

        {/* Top Losers */}
        <SectionHeader title="Top Losers" badge={{ label: 'Today', color: colors.loss.text, bg: colors.loss.bg }} />
        <View style={styles.card}>
          {losers.map((s, i) => (
            <StockRow key={s.symbol} stock={s} showDivider={i < losers.length - 1} />
          ))}
        </View>

        {/* Sector Performance */}
        <SectionHeader title="Sector Performance" />
        <View style={styles.card}>
          {sectorData.map((sector, i) => {
            const isPos = sector.changePercent >= 0;
            const barWidth = Math.min(Math.abs(sector.changePercent) * 25, 80);
            return (
              <View key={sector.name} style={[styles.sectorRow, i < sectorData.length - 1 && styles.rowDivider]}>
                <Text style={styles.sectorName}>{sector.name}</Text>
                <View style={styles.sectorRight}>
                  <View style={styles.barTrack}>
                    <View style={[
                      styles.barFill,
                      {
                        width: barWidth,
                        backgroundColor: isPos ? colors.gain.medium : colors.loss.medium,
                        alignSelf: isPos ? 'flex-start' : 'flex-end',
                      },
                    ]} />
                  </View>
                  <Text style={[styles.sectorPct, { color: isPos ? colors.gain.text : colors.loss.text }]}>
                    {isPos ? '+' : ''}{sector.changePercent.toFixed(2)}%
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ title, badge }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {badge && (
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.color }]}>{badge.label}</Text>
        </View>
      )}
    </View>
  );
}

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
  greeting: {
    fontSize: typography.xxl,
    fontWeight: '800',
    color: colors.text.primary,
  },
  updatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 3,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brand.blue,
  },
  updatedText: {
    fontSize: typography.xs,
    color: colors.text.secondary,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: typography.xs,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.md,
    fontWeight: '700',
    color: colors.text.primary,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  badgeText: {
    fontSize: typography.xs,
    fontWeight: '700',
  },
  hScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  card: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  sectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  sectorName: {
    flex: 1,
    fontSize: typography.sm,
    color: colors.text.primary,
    fontWeight: '500',
  },
  sectorRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barTrack: {
    width: 80,
    height: 6,
    backgroundColor: colors.borderSubtle,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  sectorPct: {
    fontSize: typography.sm,
    fontWeight: '700',
    width: 58,
    textAlign: 'right',
  },
});
