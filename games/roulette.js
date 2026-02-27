import Head from 'next/head';
import { useState, useRef, useEffect } from 'react';
import { useStore } from '../_app';
import { recordGame, getState } from '../../lib/store';
import { spinRoulette, rouletteResult } from '../../lib/games';

const RED_NUMBERS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
const ROULETTE_ORDER = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];

function numberColor(n) {
  if (n === 0) return 'green';
  return RED_NUMBERS.includes(n) ? 'red' : 'black';
}

function RouletteWheel({ spinning, result, onDone }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(0);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = 260; canvas.width = size; canvas.height = size;
    const cx = size/2, cy = size/2, r = size/2 - 4;
    const seg = (2*Math.PI)/37;

    const draw = (angle) => {
      ctx.clearRect(0,0,size,size);
      ctx.save(); ctx.translate(cx,cy); ctx.rotate(angle);
      ROULETTE_ORDER.forEach((num,i) => {
        const s = i*seg - Math.PI/2, e = s+seg;
        ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,r,s,e);
        ctx.fillStyle = num===0 ? '#1e8449' : RED_NUMBERS.includes(num) ? '#c0392b' : '#1a1a1a';
        ctx.fill(); ctx.strokeStyle='#333'; ctx.lineWidth=1; ctx.stroke();
        ctx.save(); ctx.rotate(s+seg/2); ctx.translate(r*0.75,0); ctx.rotate(Math.PI/2);
        ctx.fillStyle='white'; ctx.font='bold 8px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(num,0,0); ctx.restore();
      });
      ctx.beginPath(); ctx.arc(0,0,18,0,Math.PI*2);
      ctx.fillStyle='#c9a84c'; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.arc(cx,cy,r+2,0,Math.PI*2);
      ctx.strokeStyle='#c9a84c'; ctx.lineWidth=3; ctx.stroke();
    };

    if (spinning && result !== null) {
      const targetIdx = ROULETTE_ORDER.indexOf(result);
      const targetAngle = -(targetIdx*(2*Math.PI/37)) - Math.PI/2 + Math.PI/37;
      const extra = 5*Math.PI*2, start = angleRef.current;
      const diff = (targetAngle - start%(Math.PI*2) + Math.PI*4)%(Math.PI*2);
      const total = extra+diff, t0 = performance.now();
      const animate = (now) => {
        const p = Math.min((now-t0)/4000,1), e = 1-Math.pow(1-p,4);
        angleRef.current = start+total*e; draw(angleRef.current);
        if (p<1) animRef.current = requestAnimationFrame(animate); else onDone?.();
      };
      animRef.current = requestAnimationFrame(animate);
    } else { draw(angleRef.current); }
    return () => { if(animRef.current) cancelAnimationFrame(animRef.current); };
  }, [spinning, result]);

  return <canvas ref={canvasRef} style={{borderRadius:'50%', boxShadow:'0 0 24px rgba(201,168,76,0.3)'}} />;
}

export default function RoulettePage() {
  const { store, refresh } = useStore();
  const [bets, setBets] = useState([]);
  const [betAmount, setBetAmount] = useState(1);
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const addBet = (type, value) => {
    setBets(prev => {
      const ex = prev.find(b => b.type===type && b.value===value);
      if (ex) return prev.map(b => b.type===type && b.value===value ? {...b, amount:b.amount+betAmount} : b);
      return [...prev, {type, value, amount:betAmount}];
    });
  };

  const totalBet = bets.reduce((s,b) => s+b.amount, 0);

  const spin = () => {
    if (bets.length === 0 || totalBet > store.chips) return;
    const number = spinRoulette();
    let totalPayout = 0;
    for (const bet of bets) {
      const m = rouletteResult(number, bet);
      totalPayout += bet.amount * m;
    }
    const profit = totalPayout - totalBet;
    recordGame('roulette', totalBet, number, totalPayout);
    refresh();
    setSpinResult(number);
    setSpinning(true);
    setResult(null);
    // Store pending result for after animation
    window._pendingRouletteResult = { number, color: numberColor(number), payout: totalPayout, profit };
  };

  const onDone = () => {
    setSpinning(false);
    const r = window._pendingRouletteResult;
    setResult(r);
    if (r) setHistory(prev => [r, ...prev.slice(0,9)]);
    setBets([]);
  };

  const colorStyle = { red:'#c0392b', black:'#1a1a1a', green:'#1e8449' };

  return (
    <>
      <Head><title>Roulette — Royal Flush</title></Head>
      <div className="page-container" style={{maxWidth:1000}}>
        <h1 className="section-title">Roulette</h1>
        <div style={{display:'grid', gridTemplateColumns:'auto 1fr', gap:'2rem', alignItems:'start'}}>
          <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'1rem'}}>
            <div className="wheel-container">
              <div className="wheel-pointer" />
              <RouletteWheel spinning={spinning} result={spinResult} onDone={onDone} />
            </div>
            {result && (
              <div style={{textAlign:'center', background:`${colorStyle[result.color]}33`, border:`2px solid ${colorStyle[result.color]}`, borderRadius:10, padding:'0.75rem 1.5rem', animation:'fadeInUp 0.4s ease'}}>
                <div style={{display:'inline-flex', alignItems:'center', justifyContent:'center', width:48, height:48, borderRadius:'50%', fontSize:'1.2rem', fontFamily:'Playfair Display, serif', fontWeight:700, background:colorStyle[result.color], color:'white', marginBottom:'0.25rem'}}>{result.number}</div>
                <div style={{color: result.profit > 0 ? '#7dff9e' : '#ff8888', fontFamily:'Playfair Display, serif', fontWeight:700}}>
                  {result.profit > 0 ? `+${result.payout} chips` : result.profit === 0 ? 'No win' : `-${totalBet} chips`}
                </div>
              </div>
            )}
            {history.length > 0 && (
              <div style={{display:'flex', gap:5, flexWrap:'wrap', justifyContent:'center', maxWidth:280}}>
                {history.map((h,i) => (
                  <div key={i} style={{width:26, height:26, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', background:colorStyle[h.color], color:'white', fontSize:'0.65rem', fontWeight:700}}>{h.number}</div>
                ))}
              </div>
            )}
          </div>

          <div>
            {bets.length > 0 && (
              <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, padding:'0.75rem', marginBottom:'1rem', fontSize:'0.85rem'}}>
                <strong style={{color:'var(--gold)'}}>Bets: {totalBet} chips total</strong>
                <div style={{display:'flex', gap:'0.4rem', flexWrap:'wrap', marginTop:'0.4rem'}}>
                  {bets.map((b,i) => (
                    <span key={i} style={{background:'rgba(201,168,76,0.1)', border:'1px solid var(--gold-dark)', borderRadius:4, padding:'2px 8px'}}>
                      {b.type}{b.value!==undefined?` (${b.value})`:''}: {b.amount}
                      <button onClick={() => setBets(p => p.filter((_,j)=>j!==i))} style={{background:'none',border:'none',color:'var(--text-dim)',cursor:'pointer',marginLeft:4}}>×</button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{marginBottom:'1rem', display:'flex', gap:'0.5rem', alignItems:'center', flexWrap:'wrap'}}>
              <span style={{color:'var(--text-dim)', fontSize:'0.85rem'}}>Bet size:</span>
              {[1,5,10,25].map(c => (
                <button key={c} className={`chip-btn chip-btn-${c}`} onClick={() => setBetAmount(c)} style={betAmount===c?{boxShadow:'0 0 10px var(--gold)'}:{}}>{c}</button>
              ))}
            </div>

            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'0.4rem', marginBottom:'0.6rem'}}>
              {[
                {label:'🔴 Red',type:'red'},{label:'⚫ Black',type:'black'},
                {label:'1–18',type:'low'},{label:'19–36',type:'high'},
                {label:'Odd',type:'odd'},{label:'Even',type:'even'},
                {label:'1st 12',type:'dozen1'},{label:'2nd 12',type:'dozen2'},{label:'3rd 12',type:'dozen3'},
              ].map(b => (
                <button key={b.type} className="btn btn-outline btn-sm" onClick={() => addBet(b.type)} disabled={spinning}>{b.label}</button>
              ))}
            </div>

            <div style={{display:'grid', gridTemplateColumns:'repeat(13, 1fr)', gap:3, marginBottom:'0.75rem'}}>
              <div className="roulette-number num-green" onClick={() => !spinning && addBet('number',0)}>0</div>
              {Array.from({length:36},(_,i)=>i+1).map(n => (
                <div key={n} className={`roulette-number num-${numberColor(n)}`} onClick={() => !spinning && addBet('number',n)}>{n}</div>
              ))}
            </div>

            <button className="btn btn-gold btn-lg" onClick={spin} disabled={spinning || bets.length===0 || totalBet > store.chips} style={{width:'100%'}}>
              {spinning ? '🎡 Spinning...' : '🎡 Spin!'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
