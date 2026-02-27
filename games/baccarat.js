import Head from 'next/head';
import { useState } from 'react';
import { useStore } from '../_app';
import { recordGame } from '../../lib/store';
import { createDeck, playBaccarat } from '../../lib/games';
import PlayingCard from '../../components/PlayingCard';
import BetControls from '../../components/BetControls';

export default function BaccaratPage() {
  const { store, refresh } = useStore();
  const [bet, setBet] = useState(5);
  const [betOn, setBetOn] = useState('player');
  const [game, setGame] = useState(null);

  const deal = () => {
    if (bet > store.chips) return;
    const deck = createDeck(8);
    const result = playBaccarat(deck);
    let payout = 0;
    if (betOn === result.winner) {
      if (betOn === 'tie') payout = bet * 9;
      else if (betOn === 'banker') payout = Math.floor(bet * 1.95);
      else payout = bet * 2;
    }
    recordGame('baccarat', bet, result.winner, payout);
    refresh();
    setGame({ ...result, betOn, payout });
  };

  const betOptions = [
    { value: 'player', label: 'Player', odds: '1:1', color: '#3498db' },
    { value: 'banker', label: 'Banker', odds: '0.95:1', color: '#e74c3c' },
    { value: 'tie', label: 'Tie', odds: '8:1', color: '#27ae60' },
  ];

  return (
    <>
      <Head><title>Baccarat — Royal Flush</title></Head>
      <div className="page-container" style={{maxWidth:800}}>
        <h1 className="section-title">Baccarat</h1>
        <div className="game-table">
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'2rem'}}>
            <div>
              <div style={{display:'flex', justifyContent:'space-between', marginBottom:'0.5rem'}}>
                <div style={{color:'#3498db', fontFamily:'Playfair Display, serif', fontSize:'1.1rem', fontWeight:700}}>Player</div>
                {game && <div style={{color:'var(--text)', fontSize:'1.5rem', fontFamily:'Playfair Display, serif', fontWeight:700}}>{game.playerVal}</div>}
              </div>
              <div className="card-hand">
                {game?.player ? game.player.map((c,i) => <PlayingCard key={i} card={c} />) :
                  <div style={{color:'var(--text-dim)', opacity:0.4}}>—</div>}
              </div>
            </div>
            <div>
              <div style={{display:'flex', justifyContent:'space-between', marginBottom:'0.5rem'}}>
                <div style={{color:'#e74c3c', fontFamily:'Playfair Display, serif', fontSize:'1.1rem', fontWeight:700}}>Banker</div>
                {game && <div style={{color:'var(--text)', fontSize:'1.5rem', fontFamily:'Playfair Display, serif', fontWeight:700}}>{game.bankerVal}</div>}
              </div>
              <div className="card-hand">
                {game?.banker ? game.banker.map((c,i) => <PlayingCard key={i} card={c} />) :
                  <div style={{color:'var(--text-dim)', opacity:0.4}}>—</div>}
              </div>
            </div>
          </div>
          {game && (
            <div style={{marginTop:'1.5rem', textAlign:'center'}}>
              {game.betOn === game.winner ? (
                <div className="outcome-banner win">🎉 {game.betOn.toUpperCase()} Wins! +{game.payout} chips</div>
              ) : (
                <div className="outcome-banner lose">💸 {game.winner.toUpperCase()} Wins — Lost {bet} chips</div>
              )}
            </div>
          )}
        </div>

        <div style={{marginTop:'1.5rem', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'1.5rem'}}>
          <div style={{marginBottom:'1rem'}}>
            <div style={{color:'var(--text-dim)', fontSize:'0.85rem', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:'0.5rem'}}>Bet on</div>
            <div style={{display:'flex', gap:'0.5rem'}}>
              {betOptions.map(o => (
                <button key={o.value} className={betOn === o.value ? 'btn btn-gold' : 'btn btn-outline'}
                  onClick={() => setBetOn(o.value)}
                  style={betOn !== o.value ? {borderColor:o.color, color:o.color} : {}}>
                  {o.label} <span style={{fontSize:'0.75rem', opacity:0.7, marginLeft:'0.25rem'}}>{o.odds}</span>
                </button>
              ))}
            </div>
          </div>
          <BetControls bet={bet} setBet={setBet} maxBet={store.chips} />
          <div style={{display:'flex', gap:'0.75rem', marginTop:'1rem'}}>
            <button className="btn btn-gold btn-lg" onClick={deal} disabled={bet < 1 || bet > store.chips}>👑 Deal</button>
            {game && <button className="btn btn-outline" onClick={() => setGame(null)}>New Hand</button>}
          </div>
        </div>
      </div>
    </>
  );
}
