import React from 'react';
import { useCurrency } from '@/hooks/useCurrency';

interface CurrencyDisplayProps {
  amount: number;
  compact?: boolean;
  className?: string;
  currency?: string;
}

export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({ 
  amount, 
  compact = false, 
  className = "",
  currency 
}) => {
  const { format, formatCompact, preferredCurrency } = useCurrency();
  
  const displayAmount = compact ? formatCompact(amount) : format(amount);
  
  return (
    <span className={className} title={`${amount} ${currency || preferredCurrency}`}>
      {displayAmount}
    </span>
  );
};

export default CurrencyDisplay;