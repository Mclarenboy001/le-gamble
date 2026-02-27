import Head from 'next/head';
import { useState } from 'react';
import { useStore } from '../_app';
import { recordGame } from '../../lib/store';
import { createDeck, evaluatePokerHand } from '../../lib/games';
import PlayingCard from '../../components/PlayingCard';
import BetControls from '../../components/BetControls';

export default function PokerPage() {
  const { store, refresh } = useStore();
  const [bet, setBet] = useState(5);
  const [playerHand, setPlayerHand] = useState(null);
  const [aiHand, setAiHand] = useState(null);
  const [deck, setDeck] = useState([]);
  const [selected, setSelected] = useState([]);
  const [phase, setPhase] = useState('bet');
  const [result, setResult] = useState(null);

  const deal = () => {
    if (bet > store.chips) return;
    const d = createDeck();
    const ph = [d.pop(), d.pop(), d.pop(), d.pop(), d.pop()];
    const ah = [d.pop(), d.pop(), d.pop(), d.pop(), d.pop()];
    setDeck(d); setPlayerHand(ph); setAiHand(ah); setSelected([]); setResult(null); setPhase('draw');
  };

  const draw = () => {
    const d = [...deck];
    const ph = playerHand.map((c, i) => selected.includes(i) ? d.pop() : c);
    const ah = aiHand.map((c, i) => {
      const eval_ = evaluatePokerHand(aiHand);
      return eval_.rank <= 1 && i > 1 ? d.pop() : c;
    });
    const pe = evaluatePokerHand(ph);
    const ae = evaluatePokerHand(ah);
    let outcome, payout;
    if (pe.rank > ae.rank) { outcome = 'win'; payout = bet * 2; }
    else if (pe.rank === ae.rank) { outcome = 'tie'; payout = bet; }
    else { outcome = 'lose'; payout = 0; }
    recordGame('poker', bet, outcome, payout);
    refresh();
    setPlayerHand(ph); setAiHand(ah);
    setResult({ outcome, payout, playerRank: pe.name, aiRank: ae.name });
    setPhase('done');
  };

  const reset = () => { setPhase('bet'); setPlayerHand(null); setAiHand(null); setResult(null); };
  const toggle = (i) => setSelected(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i]);

  const outcomeMap = { win:'🎉 You Win!', lose:'💸 AI Wins', tie:'🤝 Split Pot' };
  const outcomeClass = { win:'win', lose:'lose', tie:'push' };

  return (
    <>
      <Head><title>Poker — Royal Flush</title></Head>
      <div className="page-container" style={{maxWidth:800}}>
        <h1 className="section-title">5-Card Draw Poker</h1>
        <div className="game-table">
          <div style={{marginBottom:'2rem'}}>
            <div style={{color:'var(--text-dim)', fontSize:'0.85rem', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'0.5rem'}}>
              AI {result ? `— ${result.aiRank}` : ''}
            </div>
            <div className="card-hand">
              {aiHand ? aiHand.map((c,i) => <PlayingCard key={i} card={phase === 'done' ? c : {hidden:true}} />) :
                <div style={{color:'var(--text-dim)', opacity:0.4}}>Waiting...</div>}
            </div>
          </div>
          {result && (
            <div className={`outcome-banner ${outcomeClass[result.outcome]}`} style={{marginBottom:'1.5rem'}}>
              {outcomeMap[result.outcome]} — Your {result.playerRank} vs AI {result.aiRank}
            </div>
          )}
          <div>
            <div style={{color:'var(--text-dim)', fontSize:'0.85rem', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'0.5rem'}}>
              You {result ? `— ${result.playerRank}` : phase === 'draw' ? '— click cards to discard' : ''}
            </div>
            <div className="card-hand">
              {playerHand ? playerHand.map((c,i) => (
                <div key={i} style={{position:'relative', cursor: phase === 'draw' ? 'pointer' : 'default'}} onClick={() => phase === 'draw' && toggle(i)}>
                  <PlayingCard card={c} />
                  {phase === 'draw' && selected.includes(i) && (
                    <div style={{position:'absolute', inset:0, background:'rgba(139,0,0,0.65)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'0.75rem', fontFamily:'Playfair Display, serif'}}>DISCARD</div>
                  )}
                </div>
              )) : <div style={{color:'var(--text-dim)', opacity:0.4}}>Place your bet to start</div>}
            </div>
          </div>
        </div>

        <div style={{marginTop:'1.5rem', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'1.5rem'}}>
          {phase === 'bet' && (
            <>
              <BetControls bet={bet} setBet={setBet} maxBet={store.chips} />
              <button className="btn btn-gold btn-lg" onClick={deal} disabled={bet < 1 || bet > store.chips} style={{marginTop:'1rem'}}>🃏 Deal</button>
            </>
          )}
          {phase === 'draw' && (
            <div>
              <p style={{color:'var(--text-dim)', fontSize:'0.9rem', marginBottom:'1rem'}}>{selected.length} card(s) selected to discard</p>
              <button className="btn btn-gold btn-lg" onClick={draw}>{selected.length === 0 ? '✋ Stand Pat' : `Draw ${selected.length}`}</button>
            </div>
          )}
          {phase === 'done' && (
            <div>
              <p style={{color:'var(--text-dim)', marginBottom:'1rem'}}>
                {result.outcome === 'win' ? `Won ${result.payout} chips!` : result.outcome === 'tie' ? 'Bet returned.' : `Lost ${bet} chips.`}
              </p>
              <button className="btn btn-gold" onClick={reset}>New Hand</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
