/**
 * Format INR currency in Indian numbering / compact Cr & L notation.
 * Examples: ₹1.42 Cr, ₹48.5L, ₹2,450
 */
export function formatINR(amount, { compact = true } = {}) {
  if (amount == null || Number.isNaN(amount)) return '₹0';
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);

  if (compact) {
    if (abs >= 1e7) {
      return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
    }
    if (abs >= 1e5) {
      return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
    }
  }

  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

export function formatNumber(num) {
  if (num == null || Number.isNaN(num)) return '0';
  return Math.round(num).toLocaleString('en-IN');
}

export function formatPct(val, decimals = 1) {
  if (val == null || Number.isNaN(val)) return '0.0%';
  return `${val.toFixed(decimals)}%`;
}
