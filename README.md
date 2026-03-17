# Real-Time Order Book Visualizer

A high-performance, full-screen market depth visualizer. Designed to handle high-frequency WebSocket data streams (up to 100 updates/sec) and render a dense, Binance-style UI without triggering full-table re-renders.

## How to Run Locally

This project is a monorepo containing both the Node.js backend simulator and the Next.js frontend. 

**Prerequisites:** Node.js (v18+)

### 1. Start the Backend Simulator
The backend generates the live market data and broadcasts it via Socket.io.

```bash
cd backend
npm install
npm run dev
```
*Runs on http://localhost:4000*

### 2. Start the Frontend UI
Open a new terminal window to run the React application.

```bash
cd frontend
npm install
npm run dev
```
*Runs on http://localhost:3000. Open this in a full-screen desktop browser.*

---

## Performance & Architecture

Handling high-frequency WebSocket data requires strict render optimization. Here are the core technical decisions:

* **Granular Component Renders (`React.memo`):** The layout is broken down into memoized `<OrderRow />` components. By passing only primitive values (`price`, `qty`), React only repaints the specific rows mutated by the backend ticker. The rest of the table remains completely static.
* **Decoupled Socket Logic:** WebSocket state management is isolated in a custom `useOrderBookSocket` hook. This enforces a strict reconnection limit (max 3 attempts) and guarantees graceful disconnects to prevent memory leaks on unmount.
* **Layout Stability:** The UI utilizes CSS Grid for strict column alignment and the `tabular-nums` CSS utility so that changing numbers do not cause horizontal layout shifts (wiggling) during rapid price fluctuations.
* **Lightweight Animations:** Flash animations and dynamic depth bars are entirely CSS-driven and triggered by a lightweight `usePrevious` hook, completely avoiding heavy JS animation libraries that block the main thread.

---

## Features Implemented

* **Immersive Layout:** Full viewport height (100vh) UI, mirroring professional trading terminals.
* **Derived Data:** Real-time client-side calculation of the "Total" volume column to increase data density.
* **Visual Depth Bars:** Dynamic background bars on each row that scale relative to the highest current volume in the book.
* **Export to JSON:** Utility to snapshot and download the live state of the order book as a `.json` file.

---

## Tech Stack
* **Frontend:** Next.js (React 18), TypeScript, Tailwind CSS, Socket.io-client.
* **Backend:** Node.js, Express, Socket.io, TypeScript.
