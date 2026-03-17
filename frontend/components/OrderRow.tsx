import React, { useEffect, useState } from 'react';
import { usePrevious } from '../hooks/usePrevious';

interface OrderRowProps {
  price: number;
  qty: number;
  type: 'bid' | 'ask';
  maxQty: number;
}

const OrderRowComponent: React.FC<OrderRowProps> = ({ price, qty, type, maxQty }) => {
  const prevPrice = usePrevious(price);
  const prevQty = usePrevious(qty);
  const [flashClass, setFlashClass] = useState('');

  useEffect(() => {
    if (prevPrice === undefined || prevQty === undefined) return;

    if (price !== prevPrice || qty !== prevQty) {
      // Softer, more professional flash
      const flashColor = type === 'bid' ? 'bg-[#0ecb81]/20' : 'bg-[#f6465d]/20';
      setFlashClass(flashColor);
      
      const timer = setTimeout(() => setFlashClass(''), 250);
      return () => clearTimeout(timer);
    }
  }, [price, qty, prevPrice, prevQty, type]);

  const depthPercentage = Math.min((qty / maxQty) * 100, 100);
  const total = price * qty; // Derived column for density

  // Binance-style colors
  const textColor = type === 'bid' ? 'text-[#0ecb81]' : 'text-[#f6465d]';
  const depthColor = type === 'bid' ? 'bg-[#0ecb81]/10' : 'bg-[#f6465d]/10';
  
  // Depth bar direction (Bids grow right-to-left, Asks grow left-to-right)
  const depthStyle = type === 'bid' 
    ? { width: `${depthPercentage}%`, right: 0 } 
    : { width: `${depthPercentage}%`, left: 0 };

  return (
    <div className={`relative flex items-center h-6 text-[13px] font-mono tabular-nums cursor-pointer hover:bg-white/5 transition-colors duration-200 ${flashClass}`}>
      {/* Animated Depth Bar */}
      <div 
        className={`absolute top-0 bottom-0 transition-all duration-300 ease-out z-0 ${depthColor}`}
        style={depthStyle}
      />
      
      {/* 3-Column Grid Layout */}
      <div className="grid grid-cols-3 w-full px-4 z-10 relative">
        <span className={`${textColor} font-medium text-left`}>
          {price.toFixed(2)}
        </span>
        <span className="text-[#EAECEF] text-right">
          {qty.toFixed(5)}
        </span>
        <span className="text-[#848E9C] text-right hidden sm:block">
          {total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>
    </div>
  );
};

export const OrderRow = React.memo(OrderRowComponent, (prevProps, nextProps) => {
  return prevProps.price === nextProps.price && prevProps.qty === nextProps.qty;
});
