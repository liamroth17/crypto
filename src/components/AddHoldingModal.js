import React, { useState, useContext } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '../theme';
import { PortfolioContext } from '../context/PortfolioContext';
import { useRealtime } from '../context/RealtimeContext';

export default function AddHoldingModal({ visible, onClose }) {
  const { addHolding } = useContext(PortfolioContext);
  const { stocks: liveStocks } = useRealtime();
  const [symbol, setSymbol] = useState('');
  const [shares, setShares] = useState('');
  const [avgPrice, setAvgPrice] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  const handleSymbolChange = (text) => {
    const upper = text.toUpperCase().trim();
    setSymbol(upper);
    if (upper.length > 0) {
      const filtered = Object.values(liveStocks)
        .filter(s => s.symbol.startsWith(upper) || s.name.toUpperCase().includes(upper))
        .slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const handleSelect = (stock) => {
    setSymbol(stock.symbol);
    setAvgPrice(stock.price.toFixed(2));
    setSuggestions([]);
  };

  const handleSave = () => {
    const sharesNum = parseFloat(shares);
    const priceNum = parseFloat(avgPrice);

    if (!symbol) return Alert.alert('Error', 'Please enter a stock symbol.');
    if (isNaN(sharesNum) || sharesNum <= 0) return Alert.alert('Error', 'Enter a valid number of shares.');
    if (isNaN(priceNum) || priceNum <= 0) return Alert.alert('Error', 'Enter a valid average price.');

    const stock = liveStocks[symbol];
    addHolding({
      symbol,
      name: stock ? stock.name : symbol,
      shares: sharesNum,
      avgPrice: priceNum,
    });
    handleClose();
  };

  const handleClose = () => {
    setSymbol('');
    setShares('');
    setAvgPrice('');
    setSuggestions([]);
    onClose();
  };

  const costBasis = parseFloat(shares) * parseFloat(avgPrice);
  const currentStock = liveStocks[symbol];
  const currentValue = currentStock ? parseFloat(shares) * currentStock.price : null;
  const canSave = symbol && shares && avgPrice;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Add Holding</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Symbol */}
            <Text style={styles.label}>Symbol or Company</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="search-outline" size={18} color={colors.text.muted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={symbol}
                onChangeText={handleSymbolChange}
                placeholder="e.g. AAPL, MSFT, NVDA"
                placeholderTextColor={colors.text.muted}
                autoCapitalize="characters"
                autoCorrect={false}
              />
            </View>

            {suggestions.length > 0 && (
              <View style={styles.suggestions}>
                {suggestions.map(s => (
                  <TouchableOpacity key={s.symbol} style={styles.suggestion} onPress={() => handleSelect(s)}>
                    <View style={styles.suggLeft}>
                      <Text style={styles.suggSymbol}>{s.symbol}</Text>
                      <Text style={styles.suggName} numberOfLines={1}>{s.name}</Text>
                    </View>
                    <Text style={[styles.suggPrice, { color: s.changePercent >= 0 ? colors.gain.text : colors.loss.text }]}>
                      ${s.price.toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Shares */}
            <Text style={styles.label}>Number of Shares</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="layers-outline" size={18} color={colors.text.muted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={shares}
                onChangeText={setShares}
                placeholder="e.g. 10.5"
                placeholderTextColor={colors.text.muted}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Average Price */}
            <Text style={styles.label}>Avg. Purchase Price</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.currSign}>$</Text>
              <TextInput
                style={styles.input}
                value={avgPrice}
                onChangeText={setAvgPrice}
                placeholder="e.g. 150.00"
                placeholderTextColor={colors.text.muted}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Preview */}
            {canSave && !isNaN(costBasis) && costBasis > 0 && (
              <View style={styles.preview}>
                <Text style={styles.previewTitle}>Position Preview</Text>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>Cost Basis</Text>
                  <Text style={styles.previewValue}>${costBasis.toFixed(2)}</Text>
                </View>
                {currentValue !== null && !isNaN(currentValue) && (
                  <>
                    <View style={styles.previewRow}>
                      <Text style={styles.previewLabel}>Current Value</Text>
                      <Text style={styles.previewValue}>${currentValue.toFixed(2)}</Text>
                    </View>
                    <View style={styles.previewRow}>
                      <Text style={styles.previewLabel}>Unrealized P&L</Text>
                      <Text style={[styles.previewValue, {
                        color: currentValue - costBasis >= 0 ? colors.gain.text : colors.loss.text,
                      }]}>
                        {currentValue - costBasis >= 0 ? '+' : ''}${(currentValue - costBasis).toFixed(2)}
                      </Text>
                    </View>
                  </>
                )}
              </View>
            )}

            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleClose}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={!canSave}
              >
                <Text style={styles.saveText}>Add to Portfolio</Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: spacing.xl }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    maxHeight: '90%',
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.xl,
    fontWeight: '700',
    color: colors.text.primary,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  label: {
    fontSize: typography.sm,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 48,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  currSign: {
    fontSize: typography.md,
    color: colors.text.secondary,
    fontWeight: '600',
    marginRight: spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: typography.md,
    color: colors.text.primary,
    height: '100%',
  },
  suggestions: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  suggestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
  suggLeft: {
    flex: 1,
    marginRight: spacing.sm,
  },
  suggSymbol: {
    fontSize: typography.sm,
    fontWeight: '700',
    color: colors.text.primary,
  },
  suggName: {
    fontSize: typography.xs,
    color: colors.text.secondary,
    marginTop: 1,
  },
  suggPrice: {
    fontSize: typography.sm,
    fontWeight: '600',
  },
  preview: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  previewTitle: {
    fontSize: typography.sm,
    fontWeight: '700',
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  previewLabel: {
    fontSize: typography.sm,
    color: colors.text.secondary,
  },
  previewValue: {
    fontSize: typography.sm,
    fontWeight: '600',
    color: colors.text.primary,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: typography.md,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  saveBtn: {
    flex: 2,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.brand.blueSubtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.4,
  },
  saveText: {
    fontSize: typography.md,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
