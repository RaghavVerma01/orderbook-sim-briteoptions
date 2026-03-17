import { OrderBook } from '@/components/OrderBook';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0B0E11] p-4 md:p-6h-screen flex flex-col bg-[#0B0E11] p-4 md:p-6 overflow-hidden">
      <OrderBook />
    </main>
  );
}