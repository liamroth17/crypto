export function tickPrice(stock) {
  const vol = stock.price * 0.0006;
  const delta = (Math.random() - 0.498) * vol;
  const newPrice = Math.max(0.01, +(stock.price + delta).toFixed(2));
  const open = stock.price - stock.change;
  const newChange = +(newPrice - open).toFixed(2);
  const newPct = open > 0 ? +((newChange / open) * 100).toFixed(2) : 0;
  return { ...stock, price: newPrice, change: newChange, changePercent: newPct };
}

export function tickIndex(index) {
  const vol = index.price * 0.0003;
  const delta = (Math.random() - 0.498) * vol;
  const newPrice = +(index.price + delta).toFixed(2);
  const open = index.price - index.change;
  const newChange = +(newPrice - open).toFixed(2);
  const newPct = open > 0 ? +((newChange / open) * 100).toFixed(2) : 0;
  return { ...index, price: newPrice, change: newChange, changePercent: newPct };
}
