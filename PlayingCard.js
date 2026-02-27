export default function PlayingCard({ card, size = 'normal' }) {
  if (!card) return null;
  if (card.hidden) return (
    <div className="playing-card hidden" style={size === 'sm' ? {width:50,height:72} : {}}>
      <div style={{fontSize: '1.5rem', textAlign:'center', marginTop:'auto', opacity:0.3}}>🂠</div>
    </div>
  );
  
  return (
    <div className={`playing-card ${card.color}`} style={size === 'sm' ? {width:50,height:72} : {}}>
      <div className="card-value-top">{card.value}<br/>{card.suit}</div>
      <div className="card-suit-center" style={size === 'sm' ? {fontSize:'1.2rem'} : {}}>{card.suit}</div>
      <div className="card-value-bottom">{card.value}</div>
    </div>
  );
}
