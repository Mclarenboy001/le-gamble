# ♠ Royal Flush Casino

A full-stack multiplayer casino with Blackjack, Roulette, Poker, and Baccarat. Built with Next.js + PostgreSQL.

## Games
- **Blackjack** — Hit or Stand vs dealer AI. Blackjack pays 3:2.
- **Roulette** — Full betting board with animated wheel.
- **5-Card Poker** — Draw poker vs house AI.
- **Baccarat** — Punto Banco with player/banker/tie bets.

## Economy
- **1 chip = £0.05** (displayed next to chip count)
- **Daily claim**: £1 = 20 chips every 24 hours
- **Watch ads**: 50p = 10 chips per ad (unlimited)
- **Spin wheel**: Win 1–100 chips or an Ad Skip
  - Spin 1/day: Free
  - Spins 2–4: Watch an ad
  - Spins 5+: 2 chips each

## Deploying to Render

### 1. Create PostgreSQL Database
- Go to Render → New → PostgreSQL
- Choose Free tier
- Copy the **Internal Database URL**

### 2. Create Web Service
- Go to Render → New → Web Service
- Connect your GitHub repo
- Configure:

| Setting | Value |
|---------|-------|
| **Runtime** | Node |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |

### 3. Set Environment Variables
In your Web Service settings → Environment:

```
DATABASE_URL=<paste your Render PostgreSQL Internal URL>
JWT_SECRET=<generate a random 32+ char string>
NODE_ENV=production
```

### 4. Deploy!
The database tables are auto-created on first request.

## Local Development

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your local PostgreSQL URL
npm run dev
```

Open http://localhost:3000

## Tech Stack
- **Next.js 14** — Frontend + API routes
- **PostgreSQL** — Users, chips, history, leaderboard
- **JWT** — Auth (httpOnly cookies)
- **Socket.io ready** — Multiplayer foundation included
