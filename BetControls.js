export default function BetControls({ bet, setBet, maxBet, onDeal, disabled }) {
  const chips = [1, 5, 10, 25, 100];
  
  return (
    <div>
      <div style={{marginBottom:'0.5rem', color:'var(--text-dim)', fontSize:'0.85rem', textTransform:'uppercase', letterSpacing:'0.05em'}}>
        Bet: <span style={{color:'var(--gold)', fontFamily:'Playfair Display, serif', fontWeight:700, fontSize:'1.1rem'}}>{bet}</span> chips
        <span style={{color:'var(--text-dim)', fontSize:'0.75rem', marginLeft:'0.5rem'}}>(£{(bet * 0.05).toFixed(2)})</span>
      </div>
      <div className="bet-controls">
        {chips.map(c => (
          <button
            key={c}
            className={`chip-btn chip-btn-${c}`}
            onClick={() => setBet(prev => Math.min(maxBet, Math.max(0, prev + c)))}
            disabled={disabled}
            title={`+${c} chips`}
          >+{c}</button>
        ))}
        <button className="btn btn-outline btn-sm" onClick={() => setBet(1)} disabled={disabled}>Min</button>
        <button className="btn btn-outline btn-sm" onClick={() => setBet(maxBet)} disabled={disabled}>Max</button>
        <button className="btn btn-outline btn-sm" onClick={() => setBet(prev => Math.max(1, Math.floor(prev / 2)))} disabled={disabled}>½</button>
        <button className="btn btn-outline btn-sm" onClick={() => setBet(prev => Math.min(maxBet, prev * 2))} disabled={disabled}>2×</button>
      </div>
    </div>
  );
}
