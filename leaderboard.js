import Head from 'next/head';
import { useStore } from './_app';

export default function HistoryPage() {
  const { store } = useStore();
  const history = store?.history || [];

  const gameIcons = { blackjack:'🃏', roulette:'🎡', poker:'♠', baccarat:'👑' };
  const totalWagered = history.reduce((s,h) => s+h.bet, 0);
  const totalPayout = history.reduce((s,h) => s+h.payout, 0);
  const profit = totalPayout - totalWagered;

  return (
    <>
      <Head><title>History — Royal Flush</title></Head>
      <div className="page-container" style={{maxWidth:700}}>
        <h1 className="section-title">Game History</h1>

        <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'1rem', marginBottom:'2rem'}}>
          {[
            { label:'Total Wagered', value:`${totalWagered} chips` },
            { label:'Total Won', value:`${totalPayout} chips` },
            { label:'Net Profit', value:`${profit >= 0 ? '+' : ''}${profit} chips`, color: profit >= 0 ? '#7dff9e' : '#ff8888' },
          ].map(s => (
            <div key={s.label} style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'1rem', textAlign:'center'}}>
              <div style={{color:'var(--text-dim)', fontSize:'0.8rem', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'0.25rem'}}>{s.label}</div>
              <div style={{fontFamily:'Playfair Display, serif', fontSize:'1.2rem', color: s.color || 'var(--gold)'}}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden'}}>
          <div style={{display:'grid', gridTemplateColumns:'40px 1fr auto auto auto', gap:'1rem', padding:'0.75rem 1.25rem', background:'rgba(201,168,76,0.08)', borderBottom:'1px solid var(--border)', color:'var(--text-dim)', fontSize:'0.8rem', textTransform:'uppercase', letterSpacing:'0.05em'}}>
            <div></div><div>Game</div><div>Bet</div><div>Payout</div><div>Result</div>
          </div>
          {history.length === 0 ? (
            <div style={{padding:'3rem', textAlign:'center', color:'var(--text-dim)'}}>No games played yet. Hit the tables!</div>
          ) : history.map((h, i) => {
            const won = h.payout > h.bet;
            const push = h.payout === h.bet;
            return (
              <div key={i} style={{display:'grid', gridTemplateColumns:'40px 1fr auto auto auto', gap:'1rem', padding:'0.75rem 1.25rem', borderBottom:'1px solid var(--border)', alignItems:'center'}}>
                <div style={{fontSize:'1.2rem'}}>{gameIcons[h.game] || '🎰'}</div>
                <div style={{fontFamily:'Playfair Display, serif', textTransform:'capitalize'}}>{h.game}</div>
                <div style={{color:'var(--text-dim)'}}>{h.bet}</div>
                <div style={{color: won ? '#7dff9e' : push ? '#88ccff' : '#ff8888', fontFamily:'Playfair Display, serif'}}>{h.payout}</div>
                <div style={{fontSize:'0.8rem', color: won ? '#7dff9e' : push ? '#88ccff' : '#ff8888'}}>
                  {won ? 'WIN' : push ? 'PUSH' : 'LOSE'}
                </div>
              </div>
            );
          })}
        </div>
        <p style={{marginTop:'1rem', color:'var(--text-dim)', fontSize:'0.8rem', textAlign:'center'}}>
          History is stored locally on this device. Clearing browser data will reset it.
        </p>
      </div>
    </>
  );
}
