import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
});

// Types
interface Level { price: number; qty: number; }
interface OrderBook {
  symbol: string;
  lastTradedPrice: number;
  timestamp: string;
  numOfLevels: number;
  bids: Level[];
  asks: Level[];
}

const INITIAL_PRICE = 102347.65;
const NUM_LEVELS = 15;

// Helper: Generate Initial Seed Data
const generateSeedBook = (): OrderBook => {
  const bids: Level[] = [];
  const asks: Level[] = [];
  let currentBidPrice = INITIAL_PRICE - 2.55;
  let currentAskPrice = INITIAL_PRICE + 2.35;

  for (let i = 0; i < NUM_LEVELS; i++) {
    bids.push({ price: Number(currentBidPrice.toFixed(2)), qty: Number((Math.random() * 20 + 1).toFixed(2)) });
    asks.push({ price: Number(currentAskPrice.toFixed(2)), qty: Number((Math.random() * 20 + 1).toFixed(2)) });
    currentBidPrice -= (Math.random() * 5 + 1);
    currentAskPrice += (Math.random() * 5 + 1);
  }

  return {
    symbol: "NIFTY",
    lastTradedPrice: INITIAL_PRICE,
    timestamp: new Date().toISOString(),
    numOfLevels: NUM_LEVELS,
    bids,
    asks
  };
};

let currentBook = generateSeedBook();
let simulatorTimer: NodeJS.Timeout | null = null;
let activeConnections = 0;

// The Engine: Mutates data simulating real market conditions
const tickMarket = () => {
  // Reset if price drifts > ±2% from initial
  const priceDrift = Math.abs(currentBook.lastTradedPrice - INITIAL_PRICE) / INITIAL_PRICE;
  if (priceDrift > 0.02) {
    currentBook = generateSeedBook();
    return;
  }

  // Randomly select 2-4 levels to modify
  const numChanges = Math.floor(Math.random() * 3) + 2; 
  
  for (let i = 0; i < numChanges; i++) {
    const isBid = Math.random() > 0.5;
    const targetArray = isBid ? currentBook.bids : currentBook.asks;
    const idx = Math.floor(Math.random() * NUM_LEVELS);
    
    // Adjust price ±0.05–0.20% and completely randomize qty
    const changePercent = (Math.random() * 0.15 + 0.05) / 100;
    const direction = Math.random() > 0.5 ? 1 : -1;
    
    targetArray[idx].price = Number((targetArray[idx].price * (1 + (changePercent * direction))).toFixed(2));
    targetArray[idx].qty = Number((Math.random() * 25 + 1).toFixed(2));
  }

  // Ensure strict sorting rules are maintained
  currentBook.bids.sort((a, b) => b.price - a.price); // Descending
  currentBook.asks.sort((a, b) => a.price - b.price); // Ascending

  // Fluctuate the last traded price slightly between the spread
  currentBook.lastTradedPrice = Number(((currentBook.bids[0].price + currentBook.asks[0].price) / 2).toFixed(2));
  currentBook.timestamp = new Date().toISOString();

  // Broadcast
  marketNamespace.emit('book-update', currentBook);
};

// API Route
app.post('/start-market', (req, res) => {
  res.json({ status: "running" });
});

// WebSocket Namespace
const marketNamespace = io.of('/marketbook');

marketNamespace.on('connection', (socket: Socket) => {
  activeConnections++;
  console.log(`Client connected: ${socket.id}. Total: ${activeConnections}`);
  
  // Immediately send current state on connect
  socket.emit('book-update', currentBook);

  // Start the simulator if it's the first connection
  if (!simulatorTimer) {
    console.log("Starting market simulator...");
    simulatorTimer = setInterval(tickMarket, Math.floor(Math.random() * 200) + 300); // Random interval between 300-500ms
  }

  socket.on('disconnect', () => {
    activeConnections--;
    console.log(`Client disconnected: ${socket.id}. Total: ${activeConnections}`);
    
    // Graceful disconnect logic
    if (activeConnections === 0 && simulatorTimer) {
      console.log("No active clients. Stopping simulator timer.");
      clearInterval(simulatorTimer);
      simulatorTimer = null;
    }
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});