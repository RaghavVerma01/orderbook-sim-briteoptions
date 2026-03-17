import { useState, useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

// Define the exact types broadcasted by our backend
export interface Level {
  price: number;
  qty: number;
}

export interface OrderBook {
  symbol: string;
  lastTradedPrice: number;
  timestamp: string;
  numOfLevels: number;
  bids: Level[];
  asks: Level[];
}

const SOCKET_URL = 'http://localhost:4000/marketbook';

export const useOrderBookSocket = () => {
  // State to hold the live data payload
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  
  // Use a ref to persist the socket instance without triggering re-renders
  const socketRef = useRef<Socket | null>(null);

  const connect = useCallback(() => {
    if (socketRef.current?.connected) return;
    
    setIsConnecting(true);

    // Initialize socket with the exact constraints requested
    const socket = io(SOCKET_URL, {
      reconnectionAttempts: 3, // Max 3 attempts
      reconnectionDelay: 1000,
      autoConnect: true,
    });

    socket.on('connect', () => {
      setIsConnected(true);
      setIsConnecting(false);
      console.log('Connected to market data stream');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      setIsConnecting(false);
      console.log('Disconnected from market data stream');
    });

    socket.on('book-update', (data: OrderBook) => {
      // Replace the entire object to trigger a reactive update
      setOrderBook(data);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
      setIsConnecting(false);
    });

    socketRef.current = socket;
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
  }, []);

  // Cleanup: Ensure socket disconnects if the component unmounts
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  return { 
    orderBook, 
    isConnected, 
    isConnecting, 
    connect, 
    disconnect 
  };
};