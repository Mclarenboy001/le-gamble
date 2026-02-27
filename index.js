import Head from 'next/head';
import Link from 'next/link';
import { useStore } from './_app';

const GAMES = [
  { href:'/games/blackjack', name:'Blackjack', icon:'🃏', desc:'Beat the dealer. Hit or stand. Classic 21.', color:'#1a3a2e', rtp:'99.5%' },
  { href:'/games/roulette', name:'Roulette', icon:'🎡', desc:'Spin the wheel. Red, black, or lucky number.', color:'#3a1a1a', rtp:'97.3%' },
  { href:'/games/poker', name:'5-Card Poker', icon:'♠', desc:'Draw poker against the house AI.', color:'#1a2a3a', rtp:'98.0%' },
  { href:'/games/baccarat', name:'Baccarat', icon:'👑', desc:'Punto Banco. Player, Banker, or Tie.', color:'#2a1a3a', rtp:'98.9%' },
];

export default function Home() {
  const { store } = useStore();
  return (
    <>
      <Head><title>Royal Flush Casino</title></Head>
      <main className="page-container">
        <div className="hero">
          <div style={{fontSize:'0.85rem', letterSpacing:'0.3em', textTransform:'uppercase', color:'var(--gold-dark)', marginBottom:'1rem'}}>✦ Est. 2024 ✦</div>
          <h1 className="hero-title">Royal Flush<br/>Casino</h1>
          <p className="hero-subtitle">Premium free-play casino. No real money. Pure strategy.</p>
          {store?.username && (
            <p style={{color:'var(--gold)', fontFamily:'Playfair Display, serif', fontSize:'1.1rem'}}>
              Welcome back, {store.username}. You have {store.chips?.toLocaleString()} chips.
            </p>
          )}
        </div>

        <hr className="gold-divider" />
        <h2 className="section-title">Choose Your Game</h2>
        <div className="games-grid">
          {GAMES.map(g => (
            <Link key={g.href} href={g.href} className="game-card">
              <div className="game-card-banner" style={{background:`radial-gradient(ellipse at center, ${g.color}, #0a0e0c)`}}>
                <span style={{fontSize:'4rem', filter:'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'}}>{g.icon}</span>
              </div>
              <div className="game-card-info">
                <div className="game-card-name">{g.name}</div>
                <div className="game-card-desc">{g.desc}</div>
                <div style={{marginTop:'0.5rem', color:'var(--gold-dark)', fontSize:'0.8rem'}}>RTP: {g.rtp}</div>
              </div>
            </Link>
          ))}
        </div>

        <hr className="gold-divider" />
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'1rem', textAlign:'center'}}>
          {[
            {icon:'🎰', label:'Daily Rewards', desc:'Claim £1 of chips every day'},
            {icon:'🎡', label:'Spin to Win', desc:'1 free spin daily, win up to 100 chips'},
            {icon:'📺', label:'Watch Ads', desc:'Earn 50p (10 chips) per ad watched'},
          ].map(item => (
            <Link key={item.label} href="/rewards" style={{textDecoration:'none'}}>
              <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'1.5rem', cursor:'pointer', transition:'all 0.2s'}}
                onMouseEnter={e => { e.currentTarget.style.borderColor='var(--gold-dark)'; e.currentTarget.style.transform='translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.transform='none'; }}>
                <div style={{fontSize:'2.5rem', marginBottom:'0.5rem'}}>{item.icon}</div>
                <div style={{fontFamily:'Playfair Display, serif', color:'var(--gold)', fontSize:'1rem', marginBottom:'0.25rem'}}>{item.label}</div>
                <div style={{color:'var(--text-dim)', fontSize:'0.85rem'}}>{item.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
