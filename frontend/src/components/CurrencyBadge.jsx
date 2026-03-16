import { getCurrencySymbol } from '../utils/currency';

export default function CurrencyBadge({ amount, currency = 'USD', className = '' }) {
  const symbol = getCurrencySymbol(currency);
  const formatted = Number(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return (
    <span className={className}>
      {symbol}{formatted}
    </span>
  );
}
