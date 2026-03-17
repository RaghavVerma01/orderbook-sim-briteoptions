"use client";

import React, { useState, useMemo } from 'react';
import { useOrderBookSocket } from '../hooks/useOrderBookSocket';
import { OrderRow } from './OrderRow';
import { ArrowDownToLine, Wifi, WifiOff } from 'lucide-react'; // If you installed lucide-react

export const OrderBook = () => {
  const { orderBook, isConnected, isConnecting, connect, disconnect } = useOrderBookSocket();
  const [depth, setDepth] = useState<number>(15);

  const maxQty = useMemo(() => {
    if (!orderBook) return 1;
    const maxBid = Math.max(...orderBook.bids.map(b => b.qty));
    const maxAsk = Math.max(...orderBook.asks.map(a => a.qty));
    return Math.max(maxBid, maxAsk);
  }, [orderBook]);

  const exportToJson = () => {
    if (!orderBook) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(orderBook, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `orderbook_${Date.now()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="w-full flex-1 flex flex-col bg-[#161A1E] text-[#B7BDC6] rounded-lg shadow-2xl overflow-hidden font-sans border border-[#2B3139]">
      {/* Header Panel */}
      <div className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0B0E11] border-b border-[#2B3139]">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-[#EAECEF]">Order Book - NIFTY/INR</h2>
          {isConnected ? (
            <span className="flex items-center text-xs font-medium text-[#0ecb81] bg-[#0ecb81]/10 px-2 py-1 rounded">
              <Wifi className="w-3 h-3 mr-1" /> Live
            </span>
          ) : (
            <span className="flex items-center text-xs font-medium text-[#f6465d] bg-[#f6465d]/10 px-2 py-1 rounded">
              <WifiOff className="w-3 h-3 mr-1" /> Offline
            </span>
          )}
        </div>
        
        <div className="flex gap-3 items-center">
          <div className="flex items-center bg-[#2B3139] rounded px-3 py-1.5">
            <label className="text-xs text-[#848E9C] mr-2">Depth</label>
            <select 
              className="bg-transparent text-sm text-[#EAECEF] focus:outline-none cursor-pointer"
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
            </select>
          </div>
          
          <button 
            onClick={exportToJson} 
            disabled={!orderBook}
            title="Export JSON"
            className="p-2 bg-[#2B3139] hover:bg-[#474D57] disabled:opacity-50 rounded transition-colors text-[#EAECEF]"
          >
            <ArrowDownToLine className="w-4 h-4" />
          </button>

          {isConnected ? (
            <button onClick={disconnect} className="px-5 py-1.5 bg-[#2B3139] hover:bg-[#f6465d]/80 hover:text-white rounded text-sm font-medium transition-colors">
              Disconnect
            </button>
          ) : (
            <button onClick={connect} disabled={isConnecting} className="px-5 py-1.5 bg-[#50F875] text-black hover:bg-[#FCD535]/90 disabled:opacity-50 rounded text-sm font-medium transition-colors">
              {isConnecting ? 'Connecting...' : 'Connect'}
            </button>
          )}
        </div>
      </div>

      {/* Main Order Book Grid */}
      <div className="flex-1 flex flex-col md:flex-row bg-[#0B0E11] pb-2 overflow-hidden">
        {orderBook ? (
          <>
            {/* Bids Container (Buy Order) */}
            <div className="flex-1 flex flex-col md:border-r border-[#2B3139]">
              {/* Column Headers */}
              <div className="grid grid-cols-3 px-4 py-2 text-xs text-[#848E9C]">
                <span className="text-left">Price (INR)</span>
                <span className="text-right">Amount</span>
                <span className="text-right hidden sm:block">Total</span>
              </div>
              <div className="flex flex-col">
                {orderBook.bids.slice(0, depth).map((bid, i) => (
                  <OrderRow key={`bid-${bid.price}-${i}`} price={bid.price} qty={bid.qty} type="bid" maxQty={maxQty} />
                ))}
              </div>
            </div>

            {/* Asks Container (Sell Order) */}
            <div className="flex-1 flex flex-col">
               {/* Column Headers */}
               <div className="grid grid-cols-3 px-4 py-2 text-xs text-[#848E9C]">
                <span className="text-left">Price (INR)</span>
                <span className="text-right">Amount</span>
                <span className="text-right hidden sm:block">Total</span>
              </div>
              <div className="flex flex-col">
                {orderBook.asks.slice(0, depth).map((ask, i) => (
                  <OrderRow key={`ask-${ask.price}-${i}`} price={ask.price} qty={ask.qty} type="ask" maxQty={maxQty} />
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="w-full flex items-center justify-center text-[#848E9C]">
            Click Connect to start receiving market data stream.
          </div>
        )}
      </div>
    </div>
  );
};