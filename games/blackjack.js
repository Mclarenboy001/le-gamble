import Head from 'next/head';
import { useState } from 'react';
import { useStore } from '../_app';
import { recordGame } from '../../lib/store';
import { createDeck, handValue, blackjackAI } from '../../lib/games';
import PlayingCard from '../../components/PlayingCard';
import BetControls from '../../components/BetControls';

export default function BlackjackPage() {
  const { store, refresh } = useStore();
  const [bet, setBet] = useState(5);
  const [playerHand, setPlayerHand] = useState(null);
  const [dealerHand, setDealerHand] = useState(null);
  const [deck, setDeck] = useState([]);
  const [phase, setPhase] = useState('bet'); // bet | playing | done
  const [outcome, setOutcome] = useState(null);
  const [payout, setPayout] = useState(0);

  const deal = () => {
    if (bet > store.chips) return;
    const d = createDeck(6);
    const ph = [d.pop(), d.pop()];
    const dh = [d.pop(), d.pop()];
    setDeck(d);
    setPlayerHand(ph);
    setDealerHand(dh);
    setOutcome(null);

    const pv = handValue(ph);
    if (pv === 21) {
      const { hand: finalDh } = blackjackAI(dh, ph, d);
      const dv = handValue(finalDh);
      const result = dv === 21 ? 'push' : 'blackjack';
      const pay = result === 'blackjack' ? Math.floor(bet * 2.5) : bet;
      setDealerHand(finalDh);
      setOutcome(result);
      setPayout(pay);
      recordGame('blackjack', bet, result, pay);
      refresh();
      setPhase('done');
    } else {
      setPhase('playing');
    }
  };

  const hit = () => {
    const newDeck = [...deck];
    const newHand = [...playerHand, newDeck.pop()];
    setDeck(newDeck);
    setPlayerHand(newHand);
    const val = handValue(newHand);
    if (val > 21) {
      setOutcome('bust');
      setPayout(0);
      recordGame('blackjack', bet, 'bust', 0);
      refresh();
      setPhase('done');
    }
  };

  const stand = () => {
    const { hand: finalDh } = blackjackAI(dealerHand, playerHand, deck);
    const pv = handValue(playerHand);
    const dv = handValue(finalDh);
    let result, pay;
    if (pv > dv || dv > 21) { result = 'win'; pay = bet * 2; }
    else if (pv === dv) { result = 'push'; pay = bet; }
    else { result = 'lose'; pay = 0; }
    setDealerHand(finalDh);
    setOutcome(result);
    setPayout(pay);
    recordGame('blackjack', bet, result, pay);
    refresh();
    setPhase('done');
  };

  const reset = () => { setPhase('bet'); setPlayerHand(null); setDealerHand(null); setOutcome(null); };

  const outcomeLabel = { win: '🎉 You Win!', lose: '💸 Dealer Wins', bust: '💥 Bust!', push: '🤝 Push', blackjack: '🃏 Blackjack!' };
  const outcomeClass = { win:'win', lose:'lose', bust:'lose', push:'push', blackjack:'blackjack' };

  return (
    <>
      <Head><title>Blackjack — Royal Flush</title></Head>
      <div className="page-container" style={{maxWidth:800}}>
        <h1 className="section-title">Blackjack</h1>
        <div className="game-table">
          <div style={{marginBottom:'2rem'}}>
            <div style={{color:'var(--text-dim)', fontSize:'0.85rem', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'0.5rem'}}>
              Dealer {phase === 'done' ? `— ${handValue(dealerHand || [])}` : ''}
            </div>
            <div className="card-hand">
              {dealerHand ? dealerHand.map((c, i) =>
                <PlayingCard key={i} card={phase === 'playing' && i === 1 ? { hidden: true } : c} />
              ) : <div style={{color:'var(--text-dim)', opacity:0.4, fontStyle:'italic'}}>Waiting for deal...</div>}
            </div>
          </div>
          {outcome && (
            <div className={`outcome-banner ${outcomeClass[outcome]}`} style={{marginBottom:'1.5rem'}}>
              {outcomeLabel[outcome]}
              {payout > 0 && <span style={{fontSize:'1rem', marginLeft:'0.5rem', opacity:0.8}}>+{payout} chips</span>}
            </div>
          )}
          <div>
            <div style={{color:'var(--text-dim)', fontSize:'0.85rem', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'0.5rem'}}>
              You {playerHand ? `— ${handValue(playerHand)}` : ''}
            </div>
            <div className="card-hand">
              {playerHand ? playerHand.map((c, i) => <PlayingCard key={i} card={c} />) :
                <div style={{color:'var(--text-dim)', opacity:0.4, fontStyle:'italic'}}>Place your bet to start</div>}
            </div>
          </div>
        </div>

        <div style={{marginTop:'1.5rem', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, padding:'1.5rem'}}>
          {phase === 'bet' && (
            <>
              <BetControls bet={bet} setBet={setBet} maxBet={store.chips} />
              <button className="btn btn-gold btn-lg" onClick={deal} disabled={bet < 1 || bet > store.chips} style={{marginTop:'1rem'}}>
                🃏 Deal
              </button>
            </>
          )}
          {phase === 'playing' && (
            <div style={{display:'flex', gap:'1rem'}}>
              <button className="btn btn-green btn-lg" onClick={hit}>👆 Hit</button>
              <button className="btn btn-red btn-lg" onClick={stand}>✋ Stand</button>
            </div>
          )}
          {phase === 'done' && (
            <div>
              <p style={{color:'var(--text-dim)', marginBottom:'1rem'}}>
                {outcome === 'win' || outcome === 'blackjack' ? `Won ${payout} chips!` :
                 outcome === 'push' ? `Bet returned.` : `Lost ${bet} chips.`}
              </p>
              <button className="btn btn-gold" onClick={reset}>New Hand</button>
            </div>
          )}
        </div>
        <div style={{marginTop:'1rem', color:'var(--text-dim)', fontSize:'0.8rem', textAlign:'center'}}>
          Blackjack pays 3:2 · Dealer stands on soft 17
        </div>
      </div>
    </>
  );
}
